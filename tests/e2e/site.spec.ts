
import { test, expect } from '@playwright/test';

test('brand, preview indexing, images and anchors', async ({ page }) => {
  const errors: string[] = [];

  page.on('pageerror', error => errors.push(error.message));

  await page.goto('/');

  await expect(page).toHaveTitle(/LUCAND/);
  await expect(page.locator('h1')).toContainText('A EVOLUÇÃO');
  const mark = page.locator('.focus-hero .focus-mark');
  await expect(mark).toHaveCount(1);
  if (await page.evaluate(() => innerWidth <= 700)) {
    await expect(mark).toBeHidden();
  } else {
    await expect(mark).toBeVisible();
  }
  await expect(page.locator('.nav .brand')).toBeVisible();

  await expect(page.locator('meta[name="robots"]'))
    .toHaveAttribute('content', 'noindex,nofollow');
  await expect(page.getByText(/pr.via conceitual da marca/i)).toHaveCount(0);
  expect(await page.locator('.nav').evaluate(el => el.getBoundingClientRect().top)).toBe(0);

  for (const id of [
    'inicio',
    'essencia',
    'treinamento',
    'fundador',
    'contato',
  ]) {
    await expect(page.locator('#' + id)).toHaveCount(1);
  }

  for (const image of await page.locator('main img').all()) {
    await image.scrollIntoViewIfNeeded();

    await expect.poll(() =>
      image.evaluate(el =>
        el instanceof HTMLImageElement &&
        el.complete &&
        el.naturalWidth > 0
      )
    ).toBe(true);
  }

  expect(errors).toEqual([]);
});

test('navigation and FAQ', async ({ page }, info) => {
  await page.goto('/');

  const menu = page.locator('.menu');

  if (info.project.name === 'mobile') {
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Escape');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');

    await menu.click();
  }

  await page
    .getByRole('navigation', { name: 'Navegação principal' })
    .getByRole('link', { name: 'O fundador' })
    .click();

  await expect(page).toHaveURL(/#fundador$/);

  if (info.project.name === 'mobile') {
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
  }

  await page.locator('summary').first().click();

  await expect(page.locator('details').first())
    .toHaveAttribute('open', '');
});

test('320px without overflow', async ({ page }, testInfo) => {
  await page.setViewportSize({
    width: 320,
    height: 720,
  });

  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);

  const result = await page.evaluate(() => {
    const root = document.documentElement;
    const viewport = root.clientWidth;

    const elements = Array.from(document.querySelectorAll('*'))
      .map(element => {
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);

        return {
          tag: element.tagName,
          id: element.id || null,
          className: element.getAttribute('class'),
          parentClass: element.parentElement?.getAttribute('class'),
          width: Math.round(rect.width),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          overflowRight: Math.max(0, Math.round(rect.right - viewport)),
          overflowLeft: Math.max(0, Math.round(-rect.left)),
          cssWidth: style.width,
          minWidth: style.minWidth,
          maxWidth: style.maxWidth,
          display: style.display,
          position: style.position,
          whiteSpace: style.whiteSpace,
          overflowX: style.overflowX,
          transform: style.transform,
        };
      })
      .filter(element =>
        element.width > 0 &&
        (element.overflowRight > 1 || element.overflowLeft > 1)
      )
      .sort((a, b) =>
        Math.max(b.overflowRight, b.overflowLeft) -
        Math.max(a.overflowRight, a.overflowLeft)
      );

    return {
      innerWidth: window.innerWidth,
      clientWidth: viewport,
      scrollWidth: root.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      totalOverflow: Math.max(0, root.scrollWidth - viewport),
      elements: elements.slice(0, 25),
    };
  });

  if (result.scrollWidth > result.clientWidth + 1) {
    console.log('\n=== OVERFLOW DIAGNOSTIC ===\n');
    console.log(JSON.stringify(result, null, 2));

    await testInfo.attach('overflow-diagnostic', {
      body: JSON.stringify(result, null, 2),
      contentType: 'application/json',
    });

    await testInfo.attach('overflow-screenshot', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  }

  expect(
    result.scrollWidth,
    `Overflow horizontal de ${result.totalOverflow}px`
  ).toBeLessThanOrEqual(result.clientWidth + 1);
});

test('reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });

  await page.goto('/');

  await expect(page.locator('.experience-title-line').first())
    .toHaveCSS('opacity', '1');
});

test('navigation without JS', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: {
      width: 390,
      height: 844,
    },
  });

  try {
    const page = await context.newPage();

    await page.goto('/');

    const link = page
      .getByRole('navigation', { name: 'Navegação principal' })
      .getByRole('link', { name: 'O fundador' });

    await expect(link).toBeVisible();

    await link.click();

    await expect(page).toHaveURL(/#fundador$/);
  } finally {
    await context.close();
  }
});

test('local typography loads without third-party font requests', async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const externalFontRequests: string[] = [];
  page.on('request', request => {
    if (request.resourceType() === 'font' && new URL(request.url()).origin !== origin) {
      externalFontRequests.push(request.url());
    }
  });
  await page.goto('/');
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    const families = Array.from(document.fonts).filter(font => font.status === 'loaded').map(font => font.family.replaceAll('"', '').replaceAll("'", ''));
    return {
      display: getComputedStyle(document.querySelector('h1')!).fontFamily,
      body: getComputedStyle(document.body).fontFamily,
      families,
    };
  });
  expect(fonts.display).toContain('Barlow Condensed');
  expect(fonts.body).toContain('Manrope Variable');
  expect(fonts.families).toContain('Barlow Condensed');
  expect(fonts.families).toContain('Manrope Variable');
  expect(fonts.families).toContain('IBM Plex Mono');
  expect(externalFontRequests).toEqual([]);
});

test('GSAP activates, reveals sections and respects a live reduced-motion change', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-motion', 'active');
  const intro = page.locator('.experience-title-line').first();
  await intro.scrollIntoViewIfNeeded();
  await expect(intro).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(root).not.toHaveAttribute('data-motion', 'active');
  await expect(page.locator('.founder .reveal').first()).toHaveCSS('opacity', '1');
  await expect(page.locator('.hero-line').first()).toHaveCSS('clip-path', 'none');
});

test('headings and content are visible on deep links', async ({ page }) => {
  await page.goto('/#fundador');
  await expect(page.locator('#fundador h2')).toBeVisible();
  await expect(page.locator('#fundador h2')).toHaveText(/Lucas\s*André\./i);
});

test('editorial layout fits common viewport widths', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 390, 768, 1024, 1440, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const sizes = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(sizes.content, 'overflow at ' + width + 'px').toBeLessThanOrEqual(sizes.viewport + 1);
    const hero = page.locator('.hero-line').first();
    expect(await hero.evaluate(el => el.scrollWidth <= el.clientWidth + 1), 'hero title at ' + width + 'px').toBe(true);
  }
});

test('FOCO uses independent artwork and text layers, without video', async ({ page }) => {
  const mediaRequests: string[] = [];
  page.on('request', request => { if (request.resourceType() === 'media') mediaRequests.push(request.url()); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 390, 768, 1024, 1440, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const word = page.getByRole('img', { name: 'FOCO', exact: true });
    await expect(word).toBeVisible();
    await expect(word.locator('text')).toHaveText('FOCO');
    const mark = page.locator('.focus-hero .focus-mark');
    if (width <= 700) {
      await expect(mark).toBeHidden();
    } else {
      await expect(mark).toBeVisible();
    }
    const runner = page.locator('img.runner-artwork');
    const background = page.locator('img.focus-background');
    await expect(runner).toHaveCount(1);
    await expect(background).toHaveCount(1);
    for (const asset of [runner, background]) {
      await expect.poll(() => asset.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      await expect(asset).toHaveAttribute('srcset', /\.webp/);
    }
    await expect(runner).toHaveAttribute('alt', /corredora/i);
    await expect(background).toHaveAttribute('alt', '');
    await expect(page.locator('[data-artwork="placeholder"]')).toHaveCount(0);
    const geometry = await page.evaluate(() => {
      const bounds = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      const stage = bounds('.focus-stage');
      const text = bounds('.focus-word');
      const athlete = bounds('.focus-athlete');
      const caption = bounds('.focus-caption');
      return {
        textFits: text.left >= stage.left - 1 && text.right <= stage.right + 1,
        artworkRelationship: innerWidth <= 700
          ? athlete.top >= text.bottom + 3
          : athlete.left < text.right && athlete.right > text.left && athlete.top < text.bottom && athlete.bottom > text.top,
        captionBelow: caption.top >= stage.bottom - 1,
        aboveText: Number(getComputedStyle(document.querySelector('.focus-athlete')!).zIndex) > Number(getComputedStyle(document.querySelector('.focus-word')!).zIndex),
      };
    });
    expect(geometry).toEqual({ textFits: true, artworkRelationship: true, captionBelow: true, aboveText: true });
    expect(await runner.evaluate((el: HTMLImageElement) => {
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(el, 0, 0, 1, 1, 0, 0, 1, 1);
      return ctx.getImageData(0, 0, 1, 1).data[3];
    })).toBeLessThan(10);
    await expect(page.locator('.focus-actions .btn')).toHaveAttribute('href', '#essencia');
    await expect(page.locator('.focus-history')).toHaveAttribute('href', '#fundador');
    await expect(page.locator('.discipline-pillar')).toHaveCount(3);
    await expect(page.locator('video')).toHaveCount(0);
  }
  expect(mediaRequests).toEqual([]);
});

test('desktop FOCO fits the actual browser height and keeps both actions visible', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop viewport contract');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const sizes = [
    [701, 560], [1024, 600], [1280, 600], [1280, 720], [1366, 625], [1366, 768],
    [1440, 720], [1536, 730], [1440, 900], [1600, 900], [1920, 900], [1920, 1080],
    [768, 1024], [820, 1180], [1024, 768], [2560, 1080], [2560, 1440],
    [3440, 1440], [3840, 2160],
  ];
  await page.setViewportSize({ width: sizes[0][0], height: sizes[0][1] });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.evaluate(() => {
      const hero = document.querySelector<HTMLElement>('.focus-hero')!;
      const bounds = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      const stage = bounds('.focus-stage');
      const word = bounds('.focus-word');
      const athlete = bounds('.focus-athlete');
      const caption = bounds('.focus-caption');
      return {
        noOverflow: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
        fits: hero.getBoundingClientRect().bottom <= window.innerHeight + 2,
        actionsFit: ['.focus-actions .btn', '.focus-history', '.focus-scroll'].every(s => bounds(s).bottom <= window.innerHeight + 2),
        stageFits: stage.height >= 179 && Math.abs(word.width - stage.width * .83) <= 2 && word.top >= stage.top - 1 && word.bottom <= stage.bottom + 1 && athlete.top >= stage.top - 1 && athlete.bottom <= stage.bottom + 1,
        noOverlap: caption.top >= stage.bottom - 1,
      };
    }), { message: 'Hero at ' + width + 'x' + height }).toEqual({ noOverflow: true, fits: true, actionsFit: true, stageFits: true, noOverlap: true });
  }
  // A change to the header border box must be observed without reloading.
  await page.setViewportSize({ width: 1366, height: 700 });
  await page.locator('.nav').evaluate((el: HTMLElement) => { el.style.paddingBlock = '10px'; });
  await expect.poll(() => page.locator('.nav').evaluate(el => ({
    actual: el.getBoundingClientRect().height,
    measured: parseFloat(getComputedStyle(document.body).getPropertyValue('--focus-header-space')),
  }))).toEqual({ actual: 98, measured: 98 });
  await expect.poll(() => page.evaluate(() => document.querySelector('.focus-hero')!.getBoundingClientRect().bottom <= innerHeight + 2)).toBe(true);
});

test('short and narrow screens retain content rather than clipping the hero', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [[390, 650], [320, 520], [1024, 480], [320, 568], [360, 640], [390, 844], [412, 915], [430, 932]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const action = page.locator('.focus-actions .btn');
    await action.scrollIntoViewIfNeeded();
    await expect(action).toBeInViewport();
    await expect(page.locator('#hero-title')).toBeVisible();
    await expect(page.locator('.runner-artwork')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  }
});

test('FOCO glyph ink and runner alpha stay inside the stage', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const viewports = info.project.name === 'desktop'
    ? [
      [1024, 600], [1280, 720], [1366, 625], [1366, 768], [1536, 730],
      [1920, 900], [1920, 1080], [2560, 1440], [3440, 1440], [3840, 2160], [768, 1024],
    ]
    : [[320, 568], [390, 844], [430, 932]];

  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const composition = await page.evaluate(async () => {
      const stage = document.querySelector('.focus-stage')!.getBoundingClientRect();
      const text = document.querySelector<SVGTextElement>('.focus-word text')!;
      const matrix = text.getScreenCTM()!;
      const runner = document.querySelector<HTMLImageElement>('.runner-artwork')!;
      await runner.decode();

      const canvas = document.createElement('canvas');
      canvas.width = runner.naturalWidth;
      canvas.height = runner.naturalHeight;
      const context = canvas.getContext('2d', { willReadFrequently: true })!;
      const font = getComputedStyle(text);
      context.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
      const glyphCorners = [...text.textContent!].flatMap((glyph, index) => {
        const baseline = text.getStartPositionOfChar(index);
        const ink = context.measureText(glyph);
        return [
          baseline.x - ink.actualBoundingBoxLeft,
          baseline.x + ink.actualBoundingBoxRight,
        ].flatMap(x => [
          baseline.y - ink.actualBoundingBoxAscent,
          baseline.y + ink.actualBoundingBoxDescent,
        ].map(y => new DOMPoint(x, y).matrixTransform(matrix)));
      });

      context.drawImage(runner, 0, 0);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      let left = canvas.width;
      let top = canvas.height;
      let right = 0;
      let bottom = 0;
      let soleLeft = 0;
      let soleRight = 0;
      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          if (data[(y * canvas.width + x) * 4 + 3] <= 16) continue;
          left = Math.min(left, x);
          top = Math.min(top, y);
          right = Math.max(right, x + 1);
          if (y + 1 > bottom) {
            bottom = y + 1;
            soleLeft = x;
          }
          soleRight = x + 1;
        }
      }

      const image = runner.getBoundingClientRect();
      const scale = Math.min(image.width / canvas.width, image.height / canvas.height);
      const originX = image.left + (image.width - canvas.width * scale) / 2;
      const originY = image.bottom - canvas.height * scale;
      const inside = (x: number, y: number) =>
        x >= stage.left && x <= stage.right && y >= stage.top && y <= stage.bottom;
      const glyphWidth = Math.max(...glyphCorners.map(p => p.x)) - Math.min(...glyphCorners.map(p => p.x));

      const background = document.querySelector<HTMLImageElement>('.focus-background')!;
      const photo = background.getBoundingClientRect();
      const shadow = document.querySelector('.focus-floor-shadow')!.getBoundingClientRect();
      const floorY = photo.bottom - photo.height * .09;
      const sceneScale = Math.max(1, stage.width / 1216);
      const shoeGap = (floorY - (originY + bottom * scale)) / sceneScale;
      const shoeX = originX + (soleLeft + soleRight) * scale / 2;
      const shadowOffset = shadow.left + shadow.width / 2 - shoeX;
      const glyphHeight = Math.max(...glyphCorners.map(p => p.y)) - Math.min(...glyphCorners.map(p => p.y));

      return {
        preservesSvgAspectRatio: Math.abs(matrix.a - matrix.d) < .001,
        preservesRunnerAspectRatio: Math.abs(image.width / image.height - 1199 / 1312) < .001,
        comparableDesktopScale: innerWidth <= 700 || ((bottom - top) * scale / glyphHeight >= 1 &&
          (bottom - top) * scale / glyphHeight <= 1.27),
        shadowOnPhotographicFloor: Math.abs(shadow.top + shadow.height / 2 - floorY) < 1 &&
          floorY <= stage.bottom && shadowOffset >= 0 && shadowOffset <= image.width * .22,
        lowestShoeAboveFloor: shoeGap >= 2 && shoeGap <= 11,
        glyphsFit: glyphCorners.every(p => inside(p.x, p.y)),
        wordStartsOnLeft: Math.min(...glyphCorners.map(p => p.x)) - stage.left <= stage.width * .12,
        // The desktop art direction intentionally reserves the right-hand side for the runner.
        wordRemainsMonumental: innerWidth <= 700 ? glyphWidth / stage.width >= .8 : glyphWidth / stage.width >= .58 && glyphWidth / stage.width <= .82,
        runnerFits: inside(originX + left * scale, originY + top * scale) &&
          inside(originX + right * scale, originY + bottom * scale),
        // Mobile reserves a separate title row; desktop retains the original overlap contract.
        runnerRemainsProminent: (bottom - top) * scale / stage.height >= (innerWidth <= 700 ? .60 : .7),
        mobileGlyphsUncovered: innerWidth > 700 || Math.max(...glyphCorners.map(p => p.y)) <= originY + top * scale,
        hasTransparentEdges: left > 0 && right < canvas.width,
      };
    });
    expect(composition, `${width}x${height}`).toEqual({
      preservesSvgAspectRatio: true,
      preservesRunnerAspectRatio: true,
      comparableDesktopScale: true,
      shadowOnPhotographicFloor: true,
      lowestShoeAboveFloor: true,
      glyphsFit: true,
      wordStartsOnLeft: true,
      wordRemainsMonumental: true,
      runnerFits: true,
      runnerRemainsProminent: true,
      mobileGlyphsUncovered: true,
      hasTransparentEdges: true,
    });
  }
});

test('hero controls work with keyboard and enlarged text without JavaScript', async ({ browser, baseURL }, info) => {
  test.skip(info.project.name !== 'desktop', 'keyboard and text enlargement contract');
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width: 800, height: 620 } });
  try {
    await page.route('/', async route => {
      const response = await route.fetch();
      const html = await response.text();
      await route.fulfill({
        response,
        body: html.replace('</head>', '<style>html { font-size: 200% } .focus-copy p { font-size: 1.5rem }</style></head>'),
      });
    });
    await page.goto('/');
    const primary = page.getByRole('link', { name: 'Conheça o clube' });
    await primary.focus();
    await expect(primary).toHaveCSS('outline-style', 'solid');
    await expect(primary).toBeInViewport();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Nossa história' })).toBeFocused();
    await page.keyboard.press('Tab');
    const scroll = page.getByRole('link', { name: 'Role para explorar o clube' });
    await expect(scroll).toBeFocused();
    await expect(scroll).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#essencia$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(800);
  } finally {
    await page.close();
  }
});

test('academy experience presents three conceptual panels with responsive layout', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#essencia');
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator('#essencia');
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(/Mais que treino\.\s*Evolução real\./);
    await expect(section.locator('[data-experience-artwork]')).toHaveCount(3);
    await expect(section.locator('.experience-story')).toHaveCount(2);
    await expect(section.getByRole('link', { name: 'Nossa filosofia' })).toHaveAttribute('href', '#treinamento');
    await expect(section.locator('.experience-footer')).toContainText('serão confirmadas');
    const layout = await section.evaluate(el => {
      const a = el.querySelectorAll('.experience-story');
      const first = a[0].getBoundingClientRect();
      const second = a[1].getBoundingClientRect();
      return { stacked: second.top >= first.bottom - 1, sideBySide: second.left >= first.right - 1, fits: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1 };
    });
    expect(layout.fits).toBe(true);
    expect(width <= 600 ? layout.stacked : layout.sideBySide).toBe(true);
  }
});

test('academy editorial adapts image proportions and preserves accessible controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 390, 768, 1024, 1440, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#essencia');
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator('#essencia');
    await expect(section.locator('.experience-signature h3')).toHaveText('Cada repetição importa.');
    await expect(section.locator('.experience-title-line')).toHaveCount(2);
    const layout = await section.evaluate(el => {
      const box = (selector: string) => el.querySelector(selector)!.getBoundingClientRect();
      const strength = box('.experience-artwork.strength');
      const performance = box('.experience-artwork.performance');
      const heading = el.querySelector('h2')!;
      return {
        portrait: strength.height > strength.width,
        landscape: performance.width > performance.height,
        headingFits: heading.scrollWidth <= heading.clientWidth + 1,
        noOverflow: document.documentElement.scrollWidth <= innerWidth + 1,
        offset: performance.top - strength.top,
      };
    });
    expect(layout.landscape && layout.headingFits && layout.noOverflow, String(width)).toBe(true);
    if (width >= 1001) {
      expect(layout.portrait).toBe(false);
      expect(Math.abs(layout.offset)).toBeLessThan(2);
    } else {
      expect(layout.portrait).toBe(true);
    }
    const cta = section.getByRole('link', { name: 'Nossa filosofia' });
    await cta.focus();
    await expect(cta).toHaveCSS('outline-style', 'solid');
  }
});

test('experience motion completes and reverts on reduced-motion change', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#essencia');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'active');
  const title = page.locator('.experience-title-line').first();
  await title.scrollIntoViewIfNeeded();
  await expect(title).toHaveCSS('opacity', '1');
  const art = page.locator('.experience-environment .art-motion');
  await art.scrollIntoViewIfNeeded();
  await expect(art).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'active');
  await expect(art).toHaveCSS('clip-path', 'none');
  await expect(title).toHaveCSS('opacity', '1');
});

test('experience stays accessible without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto('/#essencia');
    await expect(page.locator('#experience-title')).toBeVisible();
    await expect(page.locator('.experience-environment .art-motion')).toHaveCSS('opacity', '1');
    await page.getByRole('link', { name: 'Nossa filosofia' }).click();
    await expect(page).toHaveURL(/#treinamento$/);
  } finally { await context.close(); }
});

test('hero transitions directly into academy experience without the pillars strip', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.editorial-index')).toHaveCount(0);
  // Astro can emit a non-rendered script between adjacent sections.
  expect(await page.locator('#inicio').evaluate(el => {
    let next = el.nextElementSibling;
    while (next?.matches('script,style,template')) next = next.nextElementSibling;
    return next?.id;
  })).toBe('essencia');
});

test('discipline spread preserves anchors, readable geometry and conceptual labels', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 390, 768, 1024, 1440, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#treinamento');
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator('#treinamento');
    await expect(section.getByRole('heading', {level:2})).toHaveText('Disciplina.');
    await expect(section.locator('.discipline-pillar h3')).toHaveText(['Propósito.', 'Constância.', 'Progressão.']);
    await expect(section.locator('.discipline-photo-credit')).toHaveText('IMAGEM CONCEITUAL');
    await expect(section.locator('.discipline-diagram figcaption')).toContainText('ILUSTRAÇÃO CONCEITUAL');
    await expect(section.getByRole('link', {name:'Respeite o processo.'})).toHaveAttribute('href','#fundador');
    const geometry = await section.evaluate(el => {
      const b = (s:string) => el.querySelector(s)!.getBoundingClientRect();
      const photo = b('.discipline-figure'), pillars = b('.discipline-pillars'), title = el.querySelector('h2')!;
      return { stacked:pillars.top >= photo.bottom - 1, sideBySide:pillars.left >= photo.right - 1, titleFits:title.scrollWidth <= title.clientWidth + 1, pageFits:document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1 };
    });
    expect(geometry.pageFits).toBe(true);
    expect(geometry.titleFits).toBe(true);
    expect(width <= 700 ? geometry.stacked : geometry.sideBySide).toBe(true);
    await expect(section.locator('.discipline-heading')).toHaveCSS('opacity','1');
  }
});

test('discipline compact desktop spread keeps photo and principles aligned', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'Desktop composition');
  await page.emulateMedia({ reducedMotion:'reduce' });
  for (const viewport of [{width:1366,height:768},{width:1920,height:1080}]) {
    await page.setViewportSize(viewport);
    await page.goto('/#treinamento');
    await page.evaluate(() => document.fonts.ready);
    const metrics = await page.locator('#treinamento').evaluate(el => {
      const b = (s:string) => el.querySelector(s)!.getBoundingClientRect();
      const image=b('.discipline-photo'), figure=b('.discipline-figure'), pillars=b('.discipline-pillars');
      const heading=b('.discipline-heading'), conclusion=b('.discipline-conclusion'), footer=b('.discipline-footer');
      const header=document.querySelector('.nav')!.getBoundingClientRect();
      return {
        height:el.getBoundingClientRect().height, available:innerHeight-header.height,
        photoFillsColumn:Math.abs(image.width-figure.width)<2,
        topsAligned:Math.abs(image.top-pillars.top)<2,
        heightsAligned:Math.abs(image.height-pillars.height)<28,
        ordered:heading.bottom<=image.top+1 && Math.max(figure.bottom,pillars.bottom)<=conclusion.top+1 && conclusion.bottom<=footer.top+1,
      };
    });
    expect(metrics.photoFillsColumn && metrics.topsAligned && metrics.heightsAligned && metrics.ordered, JSON.stringify(metrics)).toBe(true);
    expect(metrics.height, JSON.stringify(metrics)).toBeLessThanOrEqual(metrics.available+64);
  }
});

test('discipline content remains available without JS and when text is enlarged', async ({ browser, baseURL }) => {
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,reducedMotion:'reduce',viewport:{width:390,height:844}});
  try {
    const page=await context.newPage();
    await page.route('/', async route => {
      const response=await route.fetch();
      const html=await response.text();
      await route.fulfill({response,body:html.replace('</head>','<style>html {font-size:150%;} #treinamento p {font-size:20px;}</style></head>')});
    });
    await page.goto('/#treinamento');
    const section=page.locator('#treinamento');
    await expect(section.getByRole('heading',{name:'Disciplina.'})).toBeVisible();
    await expect(section.locator('.discipline-pillar')).toHaveCount(3);
    const last=section.getByRole('link',{name:'Respeite o processo.'});
    await last.focus();
    await expect(last).toBeVisible();
    await last.click();
    await expect(page).toHaveURL(/#fundador$/);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  } finally {await context.close();}
});

test('chapters share the FOCO canvas and available viewport height', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion:'reduce' });
  const sizes=info.project.name==='desktop' ? [[768,1024],[1024,600],[1366,625],[1920,1080],[2560,1440],[3840,2160]] : [[320,568],[390,844],[430,932]];
  for (const [width,height] of sizes) {
    await page.setViewportSize({width,height});
    await page.goto('/');
    await page.evaluate(()=>document.fonts.ready);
    await expect(page.locator('html')).toHaveAttribute('data-chapter-layout','ready');
    const metrics=await page.evaluate(()=>{
      const hero=document.querySelector<HTMLElement>('.focus-wrap')!;
      const hb=hero.getBoundingClientRect(), hs=getComputedStyle(hero);
      const left=hb.left+parseFloat(hs.paddingLeft), right=hb.right-parseFloat(hs.paddingRight);
      const available=innerHeight-document.querySelector('.nav')!.getBoundingClientRect().height;
      return Array.from(document.querySelectorAll<HTMLElement>('main > section[id]')).map(section=>{
        const wrap=section.querySelector<HTMLElement>(':scope > .wrap')!;
        const b=wrap.getBoundingClientRect(), s=getComputedStyle(wrap);
        return {id:section.id, aligned:Math.abs(b.left+parseFloat(s.paddingLeft)-left)<2 && Math.abs(b.right-parseFloat(s.paddingRight)-right)<2, height:section.getBoundingClientRect().height, available};
      });
    });
    for (const m of metrics) {
      expect(m.aligned,JSON.stringify({width,viewportHeight:height,...m})).toBe(true);
      expect(m.height,JSON.stringify(m)).toBeGreaterThanOrEqual(m.available-2);
      if(width>=1001 && height>=600 && ['inicio','essencia','treinamento'].includes(m.id)) expect(m.height,JSON.stringify(m)).toBeLessThanOrEqual(m.available+64);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1)).toBe(true);
  }
});

test('soft section assist eases both directions and respects native navigation', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Mouse wheel interaction');
  await page.setViewportSize({width:1366,height:768});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/');
  const root=page.locator('html');
  await expect(root).toHaveAttribute('data-scroll-assist','soft');
  await expect(root).toHaveCSS('scroll-snap-type','none');
  await page.locator('.focus-actions .btn').click();
  await expect(page).toHaveURL(/#essencia$/);
  const distance=()=>page.evaluate(()=>document.querySelector('#treinamento')!.getBoundingClientRect().top-document.querySelector('.nav')!.getBoundingClientRect().bottom);
  await expect.poll(()=>page.evaluate(()=>Math.abs(document.querySelector('#essencia')!.getBoundingClientRect().top-document.querySelector('.nav')!.getBoundingClientRect().bottom))).toBeLessThan(3);
  for (const direction of [1,-1]) {
    await page.evaluate(dir=>{
      const section=document.querySelector('#treinamento')!;
      const header=document.querySelector('.nav')!.getBoundingClientRect().height;
      window.scrollTo({top:scrollY+section.getBoundingClientRect().top-header-dir*180,behavior:'instant'});
    },direction);
    await expect.poll(async()=>Math.abs(await distance()-direction*180)).toBeLessThan(3);
    await page.mouse.move(680,450);
    await page.mouse.wheel(0,direction*120);
    await expect(root).toHaveAttribute('data-scroll-settling','true');
    await expect.poll(async()=>Math.abs(await distance())).toBeLessThan(3);
    await expect(root).not.toHaveAttribute('data-scroll-settling','true');
  }
  // Leaving an aligned chapter must not snap back to it.
  await page.mouse.wheel(0,40);
  await expect.poll(async()=>await distance()).toBeLessThan(-25);
  await page.waitForTimeout(600);
  expect(await distance()).toBeLessThan(-25);

  // Native keyboard input still cancels the wheel correction with the depth timelines active.
  await page.evaluate(() => window.scrollBy({ top: document.querySelector('#treinamento')!.getBoundingClientRect().top
    - document.querySelector('.nav')!.getBoundingClientRect().bottom - 180, behavior: 'instant' }));
  await expect.poll(async () => Math.abs(await distance() - 180)).toBeLessThan(3);
  await page.mouse.wheel(0, 120);
  await expect(root).toHaveAttribute('data-scroll-settling', 'true');
  await page.keyboard.press('Home');
  await expect(root).not.toHaveAttribute('data-scroll-settling', 'true');
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(2);

  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(root).not.toHaveAttribute('data-scroll-assist','soft');
  await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
  await expect.poll(()=>page.evaluate(()=>Math.abs(document.documentElement.scrollHeight-innerHeight-scrollY))).toBeLessThan(3);
});

test('soft assist configuration is available on mobile and disabled for reduced motion', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/');
  const root=page.locator('html');
  await expect(root).toHaveAttribute('data-scroll-assist','soft');
  await expect(root).toHaveCSS('scroll-snap-type','none');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(root).not.toHaveAttribute('data-scroll-assist','soft');
});

test('founder preview reserves a portrait without inventing a biography or records', async ({ page }) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const [width,height] of [[320,568],[390,844],[768,1024],[1366,625],[1920,1080],[2560,1440]]) {
    await page.setViewportSize({width,height});
    await page.goto('/#fundador');
    await page.evaluate(()=>document.fonts.ready);
    const section=page.locator('#fundador');
    await expect(section.getByRole('heading',{level:2})).toHaveText(/Lucas\s*André\./i);
    await expect(section.locator('.portrait-frame')).toHaveAttribute('data-portrait','pending');
    await expect(section.locator('.founder-pending')).toContainText('a definir');
    await expect(section.locator('.archive-card')).toHaveCount(0);
    await expect(section.getByRole('link',{name:'Conheça o Lucas no Instagram'})).toHaveAttribute('href',/^https:\/\/www\.instagram\.com\//);
    const geometry=await section.evaluate(el=>{
      const b=(s:string)=>el.querySelector(s)!.getBoundingClientRect();
      const portrait=b('.founder-portrait'),profile=b('.founder-profile'),signature=b('.founder-signature');
      return {stacked:profile.top>=portrait.bottom-1,sideBySide:profile.left>=portrait.right-1,signatureBelow:signature.top>=Math.max(portrait.bottom,profile.bottom)-1, fits:document.documentElement.scrollWidth<=document.documentElement.clientWidth+1};
    });
    expect(geometry.fits && geometry.signatureBelow,JSON.stringify(geometry)).toBe(true);
    expect(width<=700?geometry.stacked:geometry.sideBySide).toBe(true);
  }
});

test('editorial footer fits the shared canvas and keeps navigation usable', async ({ page }, info) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  const sizes=info.project.name==='desktop' ? [[768,1024],[1366,625],[1920,1080],[2560,1440]] : [[320,568],[390,844],[430,932]];
  for(const [width,height] of sizes) {
    await page.setViewportSize({width,height});
    await page.goto('/');
    await page.evaluate(()=>document.fonts.ready);
    const footer=page.getByRole('contentinfo',{name:'Rodapé da LUCAND'});
    await expect(footer.locator('.closing-headline')).toHaveText(/A evolução\s*é sua\./i);
    await expect(footer.getByRole('navigation')).toBeVisible();
    const links=footer.getByRole('navigation').getByRole('link');
    await expect(links).toHaveCount(6);
    for (const link of await links.all()) {
      const href=await link.getAttribute('href');
      expect(href).toMatch(/^#/);
      await expect(page.locator(href!)).toHaveCount(1);
    }
    await expect(footer.getByRole('link',{name:/Instagram Perfil do Lucas André/})).toHaveAttribute('href',/^https:\/\/www\.instagram\.com\//);
    await expect(footer.locator('.closing-credit')).toContainText('SPACE UNDERGROUND');
    const geometry=await footer.evaluate(el=>{
      const wrap=el.querySelector('.closing-wrap')!.getBoundingClientRect();
      const hero=document.querySelector('.focus-wrap')!;
      const b=hero.getBoundingClientRect(),s=getComputedStyle(hero);
      const art=el.querySelector('.closing-brand-art')!.getBoundingClientRect();
      return {aligned:Math.abs(wrap.left-b.left-parseFloat(s.paddingLeft))<2 && Math.abs(wrap.right-b.right+parseFloat(s.paddingRight))<2,
        artFits:art.left>=wrap.left-1 && art.right<=wrap.right+1,
        pageFits:document.documentElement.scrollWidth<=document.documentElement.clientWidth+1};
    });
    expect(geometry,JSON.stringify({width,height,...geometry})).toEqual({aligned:true,artFits:true,pageFits:true});
    await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
    await expect(footer.locator('.closing-credit')).toBeInViewport();
    await footer.getByRole('link',{name:'Voltar ao topo'}).click();
    await expect(page).toHaveURL(/#inicio$/);
    await expect.poll(()=>page.evaluate(()=>Math.abs(document.querySelector('#inicio')!.getBoundingClientRect().top-document.querySelector('.nav')!.getBoundingClientRect().bottom))).toBeLessThan(3);
  }
});

test('results preview is correctly placed and never invents a case', async ({ page }) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const [width,height] of [[320,568],[390,844],[768,1024],[1366,625],[1920,1080],[2560,1440]]) {
    await page.setViewportSize({width,height});
    await page.goto('/#resultados');
    await page.evaluate(()=>document.fonts.ready);
    const section=page.locator('#resultados');
    await expect(section.getByRole('heading',{level:2})).toHaveText('Resultados.');
    await expect(section.locator('[data-case-state="preview"]')).toHaveCount(1);
    await expect(section.locator('[data-case-state="approved"]')).toHaveCount(0);
    await expect(section.locator('.result-note')).toContainText('Nenhum resultado publicado');
    await expect(section.getByRole('button')).toHaveCount(0);
    await expect(section.locator('dd')).toHaveText(['A definir','A definir','A definir']);
    await expect(page.locator('#navigation a[href="#resultados"]')).toHaveAttribute('href','#resultados');
    const geometry=await section.evaluate(el=>{
      const photo=el.querySelector('.result-figure')!.getBoundingClientRect();
      const copy=el.querySelector('.result-content')!.getBoundingClientRect();
      const signature=el.querySelector('.results-signature')!.getBoundingClientRect();
      const chapters = [...el.parentElement!.querySelectorAll(':scope > section[id]')];
      const index = chapters.indexOf(el);
      return {order:chapters[index - 1]?.id==='treinamento' && chapters[index + 1]?.id==='fundador',
        stacked:copy.top>=photo.bottom-1,sideBySide:copy.left>=photo.right-1,
        signatureBelow:signature.top>=Math.max(photo.bottom,copy.bottom)-1,
        fits:document.documentElement.scrollWidth<=document.documentElement.clientWidth+1};
    });
    expect(geometry.order && geometry.signatureBelow && geometry.fits,JSON.stringify(geometry)).toBe(true);
    expect(width<=700?geometry.stacked:geometry.sideBySide).toBe(true);
  }
});

test('hero magnetic scroll button attracts the icon within a stable clickable halo', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop','Fine mouse pointer interaction');
  await page.setViewportSize({width:1440,height:900});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/#inicio');
  const link=page.locator('[data-magnetic-scroll]');
  await link.scrollIntoViewIfNeeded();
  const box=await link.boundingBox();
  if (!box) throw new Error('Missing scroll link');
  const x=box.x+box.width+8, y=box.y+box.height/2;
  expect(await page.evaluate(({x,y})=>!!document.elementFromPoint(x,y)?.closest('[data-magnetic-scroll]'),{x,y})).toBe(true);
  await page.mouse.move(x,y);
  await expect(link).toHaveAttribute('data-magnetic-active','');
  const offset=()=>link.evaluate(el=>{
    const a=el.getBoundingClientRect(), b=el.querySelector('svg')!.getBoundingClientRect();
    return b.left+b.width/2-a.left-a.width/2;
  });
  await expect.poll(offset).toBeGreaterThan(3);
  expect(await offset()).toBeLessThanOrEqual(14.5);
  const moved=await link.boundingBox();
  expect(moved).toEqual(box);
  await page.mouse.move(box.x-40,y);
  await expect(link).not.toHaveAttribute('data-magnetic-active','');
  await expect.poll(async()=>Math.abs(await offset())).toBeLessThan(1);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.mouse.move(x,y);
  await expect(link).not.toHaveAttribute('data-magnetic-active','');
  await expect.poll(async()=>Math.abs(await offset())).toBeLessThan(1);
  await page.mouse.click(x,y);
  await expect(page).toHaveURL(/#essencia$/);
});
