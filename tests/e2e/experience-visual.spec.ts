import { test, expect } from '@playwright/test';

test('experience visual contract and media budget', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  test.setTimeout(90_000);
  const sizes = info.project.name === 'desktop' ? [[1024,600],[1280,720],[1366,625],[1366,768],[1440,900],[1920,900],[1920,1080],[2560,1440],[3440,1440],[3840,2160],[768,1024]] : [[390,844],[320,568]];
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.goto('/#essencia');
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator('#essencia');
    const panels = section.locator('[data-experience-artwork]');
    await expect(panels).toHaveCount(3);
    await expect(section.locator('.experience-motif')).toHaveCount(0);
    await expect(section.locator('.experience-performance img')).toHaveCSS('object-position', '50% 0%');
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
    if (width >= 1001 && height >= 500) {
      await section.evaluate(el => el.scrollIntoView({block:'start', behavior:'auto'}));
      const spread = await section.evaluate(el => {
        const rect = (selector: string) => el.querySelector(selector)!.getBoundingClientRect();
        const heading = rect('.experience-heading');
        const gym = rect('.experience-environment');
        const strength = rect('.experience-strength figure');
        const performance = rect('.experience-performance figure');
        const strengthCopy = rect('.experience-strength .experience-story-copy');
        const performanceCopy = rect('.experience-performance .experience-story-copy');
        const bottom = rect('.experience-footer').bottom;
        const nav = document.querySelector('.nav')!.getBoundingClientRect();
        const sectionBox = el.getBoundingClientRect();
        return {
          top: sectionBox.top,
          bottom: sectionBox.bottom,
          footerBottom: bottom,
          navBottom: nav.bottom,
          gap: strength.top - Math.max(heading.bottom, gym.bottom),
          sideBySide: heading.right <= gym.left + 1,
          storiesAligned: Math.abs(strength.top - performance.top) <= 2,
          copyBeside: strength.right <= strengthCopy.left + 1 && performance.right <= performanceCopy.left + 1,
        };
      });
      const label = `${width}x${height}`;
      expect(spread.sideBySide && spread.storiesAligned && spread.copyBeside, label).toBe(true);
      expect(spread.gap, label).toBeGreaterThanOrEqual(height >= 850 ? 24 : 12);
      expect(spread.top, label).toBeGreaterThanOrEqual(spread.navBottom - 2);
      expect(spread.bottom, label).toBeLessThanOrEqual(height + 2);
      expect(spread.footerBottom, label).toBeLessThanOrEqual(height + 2);
      await page.screenshot({path:info.outputPath(`experience-viewport-${width}x${height}.png`), animations:'disabled',scale:'css'});
    }
    await section.screenshot({ path: info.outputPath(`experience-${width}x${height}.png`), animations: 'disabled' });
  }
  expect(errors).toEqual([]);
});

test('experience preserves readable contrast and mobile reading order', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320,390,430]) {
    await page.setViewportSize({width,height:844});
    await page.goto('/#essencia');
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator('#essencia');
    const report = await section.evaluate(el => {
      const luminance = (color:string) => {
        const channels = (color.match(/[\d.]+/g) ?? []).slice(0,3).map(Number).map(v => v/255).map(v => v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
        return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722;
      };
      const ratio = (a:string,b:string) => {
        const x = luminance(a), y = luminance(b);
        return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
      };
      const paper = getComputedStyle(el).backgroundColor;
      const selectors = ['.experience-chapter .eyebrow','.experience-chapter .micro','.experience-caption','.story-index','.experience-copy p','.experience-story p','.experience-footer p','.experience-brand .micro','.experience-signature h3'];
      const ratios = selectors.flatMap(s=>Array.from(el.querySelectorAll(s),n=>ratio(getComputedStyle(n).color,paper)));
      for (const node of el.querySelectorAll('.art-credit,.experience-cta')) {
        const style=getComputedStyle(node);
        ratios.push(ratio(style.color,style.backgroundColor));
      }
      const bounds = (s:string) => el.querySelector(s)!.getBoundingClientRect();
      return {
        minContrast: Math.min(...ratios),
        order: bounds('.experience-heading').bottom <= bounds('.experience-environment').top + 1 &&
          bounds('.experience-environment').bottom <= bounds('.experience-strength').top + 1 &&
          bounds('.experience-strength').bottom <= bounds('.experience-performance').top + 1 &&
          bounds('.experience-performance').bottom <= bounds('.experience-footer').top + 1,
        overflow: document.documentElement.scrollWidth > innerWidth+1,
        target: bounds('.experience-cta').height,
      };
    });
    expect(report.minContrast).toBeGreaterThanOrEqual(4.5);
    expect(report.order).toBe(true);
    expect(report.overflow).toBe(false);
    expect(report.target).toBeGreaterThanOrEqual(44);
  }
});
