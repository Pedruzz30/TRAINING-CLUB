import { test, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

test('capture production FOCO for visual review', async ({ page }, info) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const sizes = info.project.name === 'desktop'
    ? [[1024, 600], [1366, 625], [1440, 900], [1920, 900], [1920, 1080], [2560, 1440], [3440, 1440], [768, 1024]]
    : [[320, 568], [390, 844], [430, 932]];
  const metrics = [];
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));

  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.querySelectorAll<HTMLImageElement>('.focus-hero img')).map(img => img.decode()));
    });
    await expect(page.locator('#hero-title')).toBeVisible();
    await expect(page.locator('.focus-actions .btn')).toBeVisible();
    await expect(page.locator('.runner-artwork')).toBeVisible();
    const label = width + 'x' + height;
    const report = await page.evaluate(() => {
      const rect = (selector: string) => {
        const box = document.querySelector(selector)!.getBoundingClientRect();
        return { x: box.x, y: box.y, width: box.width, height: box.height, bottom: box.bottom };
      };
      const images = Array.from(document.querySelectorAll<HTMLImageElement>('.focus-hero img')).map(img => {
        const resource = performance.getEntriesByName(img.currentSrc).at(-1) as PerformanceResourceTiming | undefined;
        return {
          asset: img.className, source: new URL(img.currentSrc).pathname,
          naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight,
          encodedBodyBytes: resource?.encodedBodySize ?? null,
          rendered: rect('.focus-hero img.' + img.classList[0]),
        };
      });
      return {
        viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
        hero: rect('.focus-hero'), stage: rect('.focus-stage'),
        word: rect('.focus-word'), athlete: rect('.runner-artwork'),
        primaryAction: rect('.focus-actions .btn'), secondaryAction: rect('.focus-history'),
        scrollAction: rect('.focus-scroll'), images,
        horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      };
    });
    expect(report.horizontalOverflow, label).toBe(false);
    if (info.project.name === 'desktop') {
      expect(report.hero.bottom, label).toBeLessThanOrEqual(height + 2);
    }
    metrics.push(report);
    await page.screenshot({ path: info.outputPath('hero-' + label + '-viewport.png'), animations: 'disabled', scale: 'css' });
    await page.locator('.focus-hero').screenshot({ path: info.outputPath('hero-' + label + '-section.png'), animations: 'disabled', scale: 'css' });
  }
  await writeFile(info.outputPath('hero-metrics.json'), JSON.stringify(metrics, null, 2), 'utf8');
  expect(errors).toEqual([]);
});
