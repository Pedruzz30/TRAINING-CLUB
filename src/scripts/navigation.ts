export function initNavigation(): void {
  const menu = document.querySelector<HTMLButtonElement>('.menu');
  const nav = document.querySelector<HTMLElement>('.links');
  if (!menu || !nav) return;
  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a'));
  const isOpen = () => menu.getAttribute('aria-expanded') === 'true';
  const setOpen = (open: boolean) => {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('open', open);
  };
  menu.addEventListener('click', () => setOpen(!isOpen()));
  links.forEach(link => link.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false);
      menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (event.target instanceof Element && !event.target.closest('.nav') && isOpen()) setOpen(false);
  });
  matchMedia('(min-width:701px)').addEventListener('change', () => setOpen(false));
  document.documentElement.classList.add('navigation-ready');
  if (!('IntersectionObserver' in window)) return;
  const spy = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of links) {
        if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-20% 0px -55% 0px' });
  document.querySelectorAll('main section[id]').forEach(section => spy.observe(section));
}
