/** Local pointer assist. Native anchor click, stable hit area, no cursor capture. */
export function initMagneticScroll(): void {
  const link = document.querySelector<HTMLAnchorElement>('[data-magnetic-scroll]');
  if (!link) return;
  const motion = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
  const reset = () => {
    link.removeAttribute('data-magnetic-active');
    link.style.removeProperty('--magnet-x');
    link.style.removeProperty('--magnet-y');
  };
  const move = (event: PointerEvent) => {
    if (!motion.matches || event.pointerType !== 'mouse' || event.buttons !== 0) { reset(); return; }
    const bounds = link.getBoundingClientRect();
    const dx = event.clientX - (bounds.left + bounds.width / 2);
    const dy = event.clientY - (bounds.top + bounds.height / 2);
    const distance = Math.hypot(dx,dy);
    const strength = .48;
    const limit = 14;
    const scale = distance > 0 ? Math.min(strength,limit / distance) : strength;
    link.style.setProperty('--magnet-x', (dx * scale).toFixed(2) + 'px');
    link.style.setProperty('--magnet-y', (dy * scale).toFixed(2) + 'px');
    link.setAttribute('data-magnetic-active','');
  };
  link.addEventListener('pointerenter',move);
  link.addEventListener('pointermove',move);
  link.addEventListener('pointerleave',reset);
  link.addEventListener('pointercancel',reset);
  link.addEventListener('pointerdown',reset);
  link.addEventListener('blur',reset);
  window.addEventListener('blur',reset);
  window.addEventListener('scroll',reset,{passive:true});
  window.addEventListener('resize',reset,{passive:true});
  motion.addEventListener('change',reset);
}
