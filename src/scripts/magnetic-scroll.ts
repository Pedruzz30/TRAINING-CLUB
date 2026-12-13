/** Keep the anchor stationary and move its artwork at most once per frame. */
export function initMagneticScroll(): void {
  const motion = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
  const events = new AbortController();
  const options = { signal: events.signal };
  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-magnetic-scroll], [data-magnetic-top]')) {
    const limit = link.hasAttribute('data-magnetic-top') ? 10 : 14;
    let bounds: DOMRect | undefined;
    let frame = 0;
    let dx = 0;
    let dy = 0;

    function reset() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      if (!bounds) return;
      bounds = undefined;
      link.removeAttribute('data-magnetic-active');
      link.style.removeProperty('--magnet-x');
      link.style.removeProperty('--magnet-y');
    }

    function move(event: PointerEvent) {
      if (!motion.matches || event.pointerType !== 'mouse' || event.buttons !== 0) {
        reset();
        return;
      }
      bounds ??= link.getBoundingClientRect();
      dx = event.clientX - (bounds.left + bounds.width / 2);
      dy = event.clientY - (bounds.top + bounds.height / 2);
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const distance = Math.hypot(dx, dy);
        const scale = distance ? Math.min(.48, limit / distance) : .48;
        link.style.setProperty('--magnet-x', (dx * scale).toFixed(2) + 'px');
        link.style.setProperty('--magnet-y', (dy * scale).toFixed(2) + 'px');
        link.setAttribute('data-magnetic-active', '');
      });
    }

    link.addEventListener('pointerenter', move, options);
    link.addEventListener('pointermove', move, options);
    for (const event of ['pointerleave', 'pointercancel', 'pointerdown', 'blur']) {
      link.addEventListener(event, reset, options);
    }
    for (const event of ['scroll', 'resize', 'blur', 'pagehide']) {
      window.addEventListener(event, reset, { ...options, passive: true });
    }
    motion.addEventListener('change', reset, options);
  }

  window.addEventListener('pagehide', event => { if (!event.persisted) events.abort(); }, options);
}
