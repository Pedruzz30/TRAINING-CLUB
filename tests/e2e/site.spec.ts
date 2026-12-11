import { test, expect } from '@playwright/test';
test('brand, preview, images and anchors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page).toHaveTitle(/LUCAND/);
  await expect(page.locator('h1')).toContainText('A EVOLUÇÃO');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,nofollow');
  for (const id of ['inicio', 'essencia', 'treinamento', 'fundador', 'contato']) {
    await expect(page.locator('#' + id)).toHaveCount(1);
  }
  for (const image of await page.locator('main img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(el => el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0)).toBe(true);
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
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'O fundador' }).click();
  await expect(page).toHaveURL(/#fundador$/);
  if (info.project.name === 'mobile') await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await page.locator('summary').first().click();
  await expect(page.locator('details').first()).toHaveAttribute('open', '');
});
test('320px without overflow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});
test('reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.intro-grid')).toHaveCSS('opacity', '1');
});
test('navigation without JS', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto('/');
    const link = page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'O fundador' });
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(/#fundador$/);
  } finally { await context.close(); }
});
