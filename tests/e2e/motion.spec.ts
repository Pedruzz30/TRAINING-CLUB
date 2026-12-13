import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import ts from 'typescript';

test('FOCO opens once and leaves a clean frame after resize, navigation and a motion preference change', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  // Record the animation start even if it completes before the test driver can query it.
  await page.addInitScript(() => {
    let starts = 0;
    new MutationObserver(records => {
      for (const { target, oldValue } of records) {
        if (oldValue === null && target instanceof HTMLElement && target.id === 'inicio') {
          document.documentElement.dataset.testOpeningStarts = String(++starts);
        }
      }
    }).observe(document, { subtree: true, attributeFilter: ['data-motion-opening'], attributeOldValue: true });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const hero = page.locator('#inicio');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-test-opening-starts', '1');
  await expect(hero.getByRole('link', { name: 'Conheça o clube' })).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(hero).not.toHaveAttribute('data-motion-opening');
  await expect(hero.locator('.focus-word')).toHaveCSS('clip-path', 'none');
  await expect(hero.locator('.runner-artwork')).toHaveCSS('opacity', '1');
  await page.setViewportSize({ width: 820, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(root).toHaveAttribute('data-motion', 'active');
  await hero.getByRole('link', { name: 'Conheça o clube' }).click();
  await expect(page).toHaveURL(/#essencia$/);
  await page.locator('#rodape .closing-top').click();
  await expect(page).toHaveURL(/#inicio$/);
  await expect(hero).not.toHaveAttribute('data-motion-opening');
  await expect(root).toHaveAttribute('data-test-opening-starts', '1');
  await page.goto('about:blank');
  await page.goto('/#fundador');
  await expect(root).toHaveAttribute('data-motion', 'active');
  await expect(root).not.toHaveAttribute('data-test-opening-starts');
  await expect(page.getByRole('heading', { name: 'Lucas André.' })).toBeVisible();
  await expect(hero.locator('.focus-word')).toHaveCSS('clip-path', 'none');
  expect(errors).toEqual([]);
});

test('Closing Edition reveals its word and the return control keeps its hitbox', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    const observer = new MutationObserver(records => {
      if (records.some(({ target }) => target instanceof SVGElement
        && target.matches('.closing-word') && target.style.clipPath.includes('inset'))) {
        document.documentElement.dataset.footerMaskObserved = 'true';
        observer.disconnect();
      }
    });
    observer.observe(document, { subtree: true, attributeFilter: ['style'] });
  });
  await page.goto('/#informacoes');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect(page.locator('html')).toHaveAttribute('data-footer-mask-observed', 'true');
  const footer = page.getByRole('contentinfo');
  await expect(footer.locator('.closing-word')).toHaveCSS('clip-path', 'none');
  const top = footer.getByRole('link', { name: 'Voltar ao topo' });
  await top.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  if (await page.evaluate(() => matchMedia('(any-hover:hover) and (any-pointer:fine)').matches)) {
    const box = (await top.boundingBox())!;
    await top.hover({ position: { x: box.width * .65, y: box.height * .25 } });
    await expect(top).toHaveAttribute('data-magnetic-active', '');
    const offset = () => top.locator('svg').evaluate(el => {
      const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      return Math.hypot(matrix.m41, matrix.m42);
    });
    await expect.poll(offset).toBeGreaterThan(1);
    expect(await offset()).toBeLessThanOrEqual(10.1);
    expect(await top.boundingBox()).toEqual(box);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(top).not.toHaveAttribute('data-magnetic-active');
  await top.click();
  await expect(page).toHaveURL(/#inicio$/);
});

test('FAQ keeps native keyboard disclosure with and without motion', async ({ page }) => {
  await page.goto('/#informacoes');
  const question = page.locator('#informacoes details').first();
  const summary = question.locator('summary');
  for (const preference of ['no-preference', 'reduce'] as const) {
    await page.emulateMedia({ reducedMotion: preference });
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(question).toHaveAttribute('open', '');
    await expect(question.locator('p')).toBeVisible();
    await expect(summary).toBeFocused();
    await page.keyboard.press('Space');
    await expect(question).not.toHaveAttribute('open');
    await expect(question.locator('p')).toBeHidden();
  }
});

test('rapid archive navigation keeps one accessible case and clears outgoing images', async ({ page }) => {
  const source = readFileSync(new URL('../../src/scripts/results-archive.ts', import.meta.url), 'utf8');
  const initializer = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#resultados');
  await page.locator('[data-results-archive]').evaluate(async archive => {
    const original = archive.querySelector<HTMLElement>('[data-result-case]')!;
    const existingPhoto = document.querySelector<HTMLImageElement>('.focus-background')!;
    let finalCase = original;
    for (let i = 1; i <= 3; i++) {
      const entry = i === 1 ? original : original.cloneNode(true) as HTMLElement;
      entry.setAttribute('aria-label', 'Fixture ' + i);
      const frame = entry.querySelector('.result-image')!;
      const photo = document.createElement('img');
      photo.src = existingPhoto.currentSrc;
      photo.alt = '';
      frame.replaceChildren(photo);
      if (i !== 1) {
        finalCase.after(entry);
        finalCase = entry;
      }
      await photo.decode();
    }
    const controls = document.createElement('div');
    controls.className = 'results-controls';
    controls.hidden = true;
    controls.innerHTML = '<span data-results-status aria-live="polite"></span>'
      + '<div class="results-buttons"><button data-results-prev>Anterior</button><button data-results-next>Próxima</button></div>';
    archive.append(controls);
  });
  await page.addScriptTag({ type: 'module', content: initializer + '\ninitResultsArchive();' });
  const archive = page.locator('[data-results-archive]');
  const cases = archive.getByRole('article');
  const next = archive.getByRole('button', { name: 'Próxima' });
  await next.click();
  await expect(archive.locator('.result-outgoing[aria-hidden="true"]')).toHaveCount(1);
  await next.press('Enter');
  await expect(cases).toHaveCount(1);
  await expect(cases.first()).toHaveAccessibleName('Fixture 3');
  await expect(archive.locator('[data-results-status]')).toHaveText('03 / 03');
  await expect(archive.locator('.result-outgoing')).toHaveCount(0);
  await expect(archive.locator('[data-active]')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await archive.getByRole('button', { name: 'Anterior' }).click();
  await expect(cases.first()).toHaveAccessibleName('Fixture 2');
  await expect(archive.locator('.result-outgoing, [data-active]')).toHaveCount(0);
});

test('expressive desktop motion deepens the scene while reduced motion restores it', async ({ page }, info) => {
  const desktop = info.project.name !== 'mobile';
  if (desktop) await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#inicio');
  await page.evaluate(() => document.fonts.ready);
  const word = page.locator('.focus-word');
  const offset = () => word.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42);
  await page.evaluate(() => {
    const hero = document.getElementById('inicio')!;
    window.scrollTo({ top: hero.offsetTop + hero.offsetHeight * .82, behavior: 'instant' });
  });
  if (desktop) await expect.poll(offset).toBeLessThan(-25);
  else await expect(word).toHaveCSS('transform', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(word).toHaveCSS('transform', 'none');
  await expect(word).toHaveCSS('clip-path', 'none');
});


test('Hero staging fails open when the animation module cannot load', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.route('**/*', route => route.request().resourceType() === 'script'
    ? route.abort() : route.continue());
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).not.toHaveAttribute('data-hero-pending');
  await expect(page.locator('.focus-word')).toHaveCSS('clip-path', 'none');
  await expect(page.locator('.runner-artwork')).toHaveCSS('opacity', '1');
  await expect(page.locator('#inicio').getByRole('link', { name: 'Conheça o clube' })).toBeVisible();
});


test('Hero opens on reload at the top without clipping either artwork layer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    const observer = new MutationObserver(records => {
      if (records.some(({ target, oldValue }) => target instanceof HTMLElement
        && target.id === 'inicio' && oldValue === null)) {
        document.documentElement.dataset.testHeroOpened = 'true';
        const hero = document.getElementById('inicio')!;
        const word = hero.querySelector('.focus-word')!;
        const runner = hero.querySelector('.runner-artwork')!;
        const start = performance.now();
        const sample = () => {
          const wordStyle = getComputedStyle(word);
          const runnerStyle = getComputedStyle(runner);
          if (wordStyle.clipPath !== 'none' || runnerStyle.clipPath !== 'none') {
            document.documentElement.dataset.testHeroClipped = 'true';
          }
          const opacity = Number(wordStyle.opacity);
          if (performance.now() - start > 300 && opacity > .4 && opacity < .95) {
            document.documentElement.dataset.testHeroIntermediate = 'true';
          }
          if (hero.hasAttribute('data-motion-opening')) requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      }
    });
    observer.observe(document, { subtree: true, attributeFilter: ['data-motion-opening'], attributeOldValue: true });
  });
  await page.goto('/#inicio');
  await expect(page.locator('html')).toHaveAttribute('data-test-hero-opened', 'true');
  await expect(page.locator('#inicio')).not.toHaveAttribute('data-motion-opening');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('data-test-hero-opened', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-test-hero-intermediate', 'true');
  await expect(page.locator('#inicio')).not.toHaveAttribute('data-motion-opening');
  await expect(page.locator('html')).not.toHaveAttribute('data-test-hero-clipped');
  await expect(page.locator('.focus-word')).toHaveCSS('opacity', '1');
  await expect(page.locator('.runner-artwork')).toHaveCSS('opacity', '1');
});
