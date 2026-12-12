
import { test, expect } from '@playwright/test';

test('brand, preview, images and anchors', async ({ page }) => {
  const errors: string[] = [];

  page.on('pageerror', error => errors.push(error.message));

  await page.goto('/');

  await expect(page).toHaveTitle(/LUCAND/);
  await expect(page.locator('h1')).toContainText('A EVOLUÇÃO');

  await expect(page.locator('meta[name="robots"]'))
    .toHaveAttribute('content', 'noindex,nofollow');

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

  await expect(page.locator('.intro-grid'))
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

test('local typography loads without third-party font requests', async ({ page }) => {
  const externalFontRequests: string[] = [];
  page.on('request', request => {
    if (request.resourceType() === 'font' && new URL(request.url()).origin !== 'http://127.0.0.1:4322') {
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
  const intro = page.locator('.intro-grid');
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
  await expect(page.locator('#fundador h2')).toContainText('próximo nível');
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
        overlaps: athlete.left < text.right && athlete.right > text.left && athlete.top < text.bottom && athlete.bottom > text.top,
        captionBelow: caption.top >= stage.bottom - 1,
        aboveText: Number(getComputedStyle(document.querySelector('.focus-athlete')!).zIndex) > Number(getComputedStyle(document.querySelector('.focus-word')!).zIndex),
      };
    });
    expect(geometry).toEqual({ textFits: true, overlaps: true, captionBelow: true, aboveText: true });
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
    await expect(page.locator('.training-panel')).toHaveCount(2);
    await expect(page.locator('video')).toHaveCount(0);
  }
  expect(mediaRequests).toEqual([]);
});

test('desktop FOCO fits the actual browser height and keeps both actions visible', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop viewport contract');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const sizes = [
    [701, 560], [1024, 600], [1280, 600], [1366, 625], [1366, 768],
    [1536, 730], [1920, 900], [1920, 1080], [2560, 1440],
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
        fits: hero.getBoundingClientRect().bottom <= window.innerHeight + 2,
        actionsFit: ['.focus-actions .btn', '.focus-history', '.focus-scroll'].every(s => bounds(s).bottom <= window.innerHeight + 2),
        stageFits: stage.height >= 179 && Math.abs(word.width - stage.width) <= 2 && word.top >= stage.top - 1 && word.bottom <= stage.bottom + 1 && athlete.top >= stage.top - 1 && athlete.bottom <= stage.bottom + 1,
        noOverlap: caption.top >= stage.bottom - 1,
      };
    }), { message: 'Hero at ' + width + 'x' + height }).toEqual({ fits: true, actionsFit: true, stageFits: true, noOverlap: true });
  }
  // Re-measure a changing announcement without navigation or reload.
  await page.setViewportSize({ width: 1366, height: 700 });
  await page.locator('.preview').evaluate((el: HTMLElement) => { el.style.paddingBlock = '20px'; });
  await expect.poll(() => page.evaluate(() => document.querySelector('.focus-hero')!.getBoundingClientRect().bottom <= innerHeight + 2)).toBe(true);
});

test('short and narrow screens retain content rather than clipping the hero', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [[390, 650], [320, 520], [1024, 480]]) {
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
