import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import ts from 'typescript';

test('preview metadata allows crawling the noindex directive without advertising a sitemap', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,nofollow');
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toBe('User-agent: *\nAllow: /\n');
  expect((await request.get('/sitemap.xml')).status()).toBe(404);
});

test('short mobile menu scrolls to its last link and aligns the destination', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 256 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Abrir menu' });
  await menu.click();
  const nav = page.getByRole('navigation', { name: 'Navegação principal' });
  expect(await nav.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  const contact = nav.getByRole('link', { name: 'Contato' });
  await contact.focus();
  await expect(contact).toBeInViewport({ ratio: .95 });
  await contact.press('Enter');
  await expect(page).toHaveURL(/#contato$/);
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect.poll(() => page.locator('#contato').evaluate(el =>
    Math.abs(el.getBoundingClientRect().top - document.querySelector('.nav')!.getBoundingClientRect().bottom)
  )).toBeLessThan(3);
  expect(errors).toEqual([]);
});

test('archive supports a single case and announces multiple cases with keyboard controls', async ({ page }) => {
  // Use the production initializer with synthetic HTML confined to this test.
  const source = readFileSync(new URL('../../src/scripts/results-archive.ts', import.meta.url), 'utf8');
  const initializer = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const caseMarkup = (index: number) => `<article data-result-case>Fixture ${index}</article>`;
  const controls = `
    <div class="results-controls" hidden>
      <span data-results-status aria-live="polite"></span>
      <button data-results-prev>Anterior</button>
      <button data-results-next>Próxima</button>
    </div>`;
  const cases = page.locator('[data-result-case]');
  await page.setContent(`<section data-results-archive>${caseMarkup(1)}</section>`);
  await page.addScriptTag({ type: 'module', content: initializer + '\ninitResultsArchive();' });
  await expect(cases.first()).toBeVisible();
  await expect(page.getByRole('button')).toHaveCount(0);

  await page.setContent(`<section data-results-archive>${[1, 2, 3].map(caseMarkup).join('')}${controls}</section>`);
  await expect(cases.filter({ visible: true })).toHaveCount(3);
  await page.addScriptTag({ type: 'module', content: initializer + '\ninitResultsArchive();' });
  const previous = page.getByRole('button', { name: 'Anterior' });
  const next = page.getByRole('button', { name: 'Próxima' });
  const status = page.locator('[data-results-status]');
  await expect(previous).toBeDisabled();
  await expect(status).toHaveText('01 / 03');
  await next.press('Enter');
  await expect(cases.filter({ visible: true })).toHaveText('Fixture 2');
  await expect(status).toHaveText('02 / 03');
  await next.press('Enter');
  await expect(next).toBeDisabled();
  await expect(previous).toBeFocused();
  await expect(cases.filter({ visible: true })).toHaveText('Fixture 3');
  await previous.press('Enter');
  await previous.press('Enter');
  await expect(next).toBeFocused();
  await expect(cases.filter({ visible: true })).toHaveText('Fixture 1');
});
