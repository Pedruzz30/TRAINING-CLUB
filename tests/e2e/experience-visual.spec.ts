import { test, expect } from '@playwright/test';

test('experience visual contract and media budget', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const sizes = info.project.name === 'desktop' ? [[1440, 900], [768, 1024]] : [[390, 844], [320, 568]];
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.goto('/#essencia');
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator('#essencia');
    const panels = section.locator('[data-experience-artwork]');
    await expect(panels).toHaveCount(3);
    for (const panel of await panels.all()) {
      const state = await panel.getAttribute('data-asset-state');
      await panel.scrollIntoViewIfNeeded();
      expect(state, 'Committed photography must replace the placeholder').toBe('concept');
      if (state === 'concept') {
        const img = panel.locator('img');
        await expect(img).toHaveAttribute('loading', 'lazy');
        await expect(img).toHaveAttribute('alt', /Imagem conceitual/);
        await img.evaluate(async (node: HTMLImageElement) => {
          await node.decode();
          if (!node.naturalWidth || !node.naturalHeight) throw Error('Invalid image');
        });
        const kind = await panel.getAttribute('data-experience-artwork');
        const expectedRatio = kind === 'environment' ? 16/9 : kind === 'strength' ? 3/4 : 4/3;
        const photo = await img.evaluate((node: HTMLImageElement) => ({
          aspect: node.naturalWidth / node.naturalHeight,
          path: new URL(node.currentSrc).pathname,
          fit: getComputedStyle(node).objectFit,
        }));
        expect(Math.abs(photo.aspect - expectedRatio), kind ?? '').toBeLessThan(.035);
        expect(photo.path).toMatch(/\.(avif|webp)$/);
        expect(photo.fit).toBe('cover');
        await expect(panel.locator('.art-credit')).toBeVisible();
        await expect(panel.locator('source[type="image/avif"]')).toHaveCount(1);
        await expect(panel.locator('source[type="image/webp"]')).toHaveCount(1);
      } else {
        expect(state).toBe('placeholder');
        await expect(panel.locator('img')).toHaveCount(0);
        await expect(panel.getByText('FOTOGRAFIA A DEFINIR')).toBeVisible();
      }
    }
    const metrics = await section.evaluate(el => {
      const bounds = el.querySelector('.wrap')!.getBoundingClientRect();
      const boxes = [...el.querySelectorAll('.experience-title-line, [data-experience-artwork], .experience-cta, .experience-signature')].map(node => node.getBoundingClientRect());
      const images = [...el.querySelectorAll<HTMLImageElement>('img')];
      const resources = new Set(images.map(img => img.currentSrc));
      const transfer = performance.getEntriesByType('resource').filter(entry => resources.has(entry.name))
        .reduce((sum, entry) => sum + (entry as PerformanceResourceTiming).encodedBodySize, 0);
      return {
        fits: boxes.every(box => box.left >= bounds.left - 1 && box.right <= bounds.right + 1),
        overflow: el.scrollWidth - el.clientWidth,
        external: images.some(img => new URL(img.currentSrc).origin !== location.origin),
        photoCount: images.length,
        transfer,
      };
    });
    expect(metrics.fits, String(width)).toBe(true);
    expect(metrics.overflow).toBeLessThanOrEqual(1);
    expect(metrics.external).toBe(false);
    expect(metrics.transfer).toBeLessThanOrEqual(450 * 1024);
    expect(metrics.photoCount).toBe(3);
    await section.screenshot({ path: info.outputPath(`experience-${width}x${height}.png`), animations: 'disabled' });
  }
  expect(errors).toEqual([]);
});
