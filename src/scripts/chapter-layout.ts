/** One actual sticky-header measurement for layout and native anchor alignment.
 * CSS handles snapping; no wheel/touch interception or forced scroll animation. */
export function initChapterLayout(): void {
  const header = document.querySelector<HTMLElement>('.nav');
  if (!header) return;
  const root = document.documentElement;
  let lastHeight = -1;
  const measure = () => {
    const height = header.getBoundingClientRect().height;
    if (height <= 0 || height === lastHeight) return;
    lastHeight = height;
    root.style.setProperty('--focus-header-space', height + 'px');
    root.dataset.chapterLayout = 'ready';
  };
  measure();
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(measure);
    observer.observe(header, { box: 'border-box' });
    window.addEventListener('pagehide', event => {
      if (!event.persisted) observer.disconnect();
    });
  } else {
    window.addEventListener('resize', measure, { passive: true });
  }
}
