/** One actual sticky-header measurement for layout and native anchor alignment. */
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
  initScrollAssist(header);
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

/** Keep native scrolling, then softly correct small offsets after the gesture.
 * Never trap a visitor at the boundary they just left. */
function initScrollAssist(header: HTMLElement): void {
  const root = document.documentElement;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section[id]'));
  if (!sections.length) return;
  let timer = 0;
  let frame = 0;
  let origin: number | null = null;
  let touching = false;
  let moving = false;
  const stop = () => {
    window.clearTimeout(timer);
    cancelAnimationFrame(frame);
    timer = frame = 0;
    origin = null;
    touching = moving = false;
    delete root.dataset.scrollSettling;
  };
  const sync = () => {
    stop();
    if (preference.matches) delete root.dataset.scrollAssist;
    else root.dataset.scrollAssist = 'soft';
  };
  const blocked = () => preference.matches || document.hidden ||
    document.body.classList.contains('lock') ||
    !!document.querySelector('.menu[aria-expanded="true"]') ||
    (window.visualViewport?.scale ?? 1) > 1.01;
  const settle = () => {
    timer = 0;
    if (origin === null || touching || blocked()) { stop(); return; }
    const start = window.scrollY;
    const departure = origin;
    origin = null;
    if (Math.abs(start - departure) < 2) return;
    const headerHeight = header.getBoundingClientRect().height;
    const max = Math.max(0, root.scrollHeight - innerHeight);
    const radius = Math.min(120, Math.max(48, (innerHeight - headerHeight) * .15));
    const targets = sections.map(section =>
      Math.max(0, Math.min(max, start + section.getBoundingClientRect().top - headerHeight)));
    const target = targets.reduce((nearest, value) =>
      Math.abs(value - start) < Math.abs(nearest - start) ? value : nearest, targets[0]);
    const distance = target - start;
    // Avoid pulling back to the chapter just left, or grabbing distant content.
    if (Math.abs(distance) < 2 || Math.abs(distance) > radius || Math.abs(target - departure) < 3) return;
    const duration = Math.min(440, 280 + Math.abs(distance) * 1.3);
    const began = performance.now();
    moving = true;
    root.dataset.scrollSettling = 'true';
    const tick = (now: number) => {
      if (!moving || blocked()) { stop(); return; }
      const t = Math.min(1, (now - began) / duration);
      // Smoothstep: zero velocity at both ends, identical for up and down.
      const eased = t * t * (3 - 2 * t);
      window.scrollTo({ top: start + distance * eased, behavior: 'instant' });
      if (t < 1) frame = requestAnimationFrame(tick);
      else { frame = 0; moving = false; delete root.dataset.scrollSettling; }
    };
    frame = requestAnimationFrame(tick);
  };
  const queue = () => {
    window.clearTimeout(timer);
    if (origin !== null && !touching && !moving) timer = window.setTimeout(settle, 140);
  };
  const begin = () => {
    if (blocked()) { stop(); return; }
    if (moving) stop();
    origin ??= window.scrollY;
  };
  window.addEventListener('wheel', event => {
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) { stop(); return; }
    if (!event.deltaY) return;
    begin();
    queue();
  }, { passive: true });
  window.addEventListener('touchstart', event => {
    stop();
    if (event.touches.length !== 1 || blocked()) return;
    begin();
    touching = true;
  }, { passive: true });
  window.addEventListener('touchend', event => {
    if (event.touches.length) return;
    touching = false;
    queue();
  }, { passive: true });
  window.addEventListener('touchcancel', stop, { passive: true });
  window.addEventListener('scroll', queue, { passive: true });
  // Any new interaction wins over the correction. Native links and keyboard
  // navigation stay native; no preventDefault or synthetic wheel events.
  window.addEventListener('pointerdown', event => { if (event.pointerType !== 'touch') stop(); }, { passive: true });
  window.addEventListener('keydown', stop);
  window.addEventListener('click', stop, { capture: true });
  window.addEventListener('hashchange', stop);
  window.addEventListener('resize', stop, { passive: true });
  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', stop);
  preference.addEventListener('change', sync);
  sync();
}
