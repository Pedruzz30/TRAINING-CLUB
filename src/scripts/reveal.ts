export function initReveal(): void {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window) || reduced.matches) return;
  const targets = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
  if (!targets.length) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('show');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.08 });
  targets.forEach(target => observer.observe(target));
  root.classList.add('js');
  reduced.addEventListener('change', event => {
    if (!event.matches) return;
    observer.disconnect();
    root.classList.remove('js');
    targets.forEach(target => target.classList.add('show'));
  });
}
