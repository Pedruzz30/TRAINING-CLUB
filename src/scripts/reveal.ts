import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Progressive enhancement: content is visible in the static HTML/CSS. */
export function initReveal(): void {
  if (!document.querySelector('main')) return;
  gsap.registerPlugin(ScrollTrigger);
  const root = document.documentElement;
  const media = gsap.matchMedia();

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const hero = document.querySelector<HTMLElement>('.hero');
    const animations = new Map<HTMLElement, gsap.core.Tween>();
    // Do not replay the opening on deep links or restored scroll positions.
    if (hero && !location.hash && scrollY < 80) {
      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
      intro.fromTo('.nav .mark path', { opacity: .45 }, { opacity: 1, duration: .6 }, 0)
        .fromTo('.hero-line', { y: 18, clipPath: 'inset(0 0 100% 0)' },
          { y: 0, clipPath: 'inset(0 0 0% 0)', duration: .72, stagger: .13, clearProps: 'transform,clipPath' }, 0)
        .fromTo('.focus-word', { clipPath: 'inset(100% 0 0 0)', y: 12 }, { clipPath: 'inset(0% 0 0 0)', y: 0, duration: .85, clearProps: 'clipPath,transform' }, 0)
        .fromTo('.runner-artwork', { x: -18, opacity: .15 }, { x: 0, opacity: 1, duration: .8, clearProps: 'transform,opacity' }, .2)
        .fromTo('.hero .eyebrow, .hero p, .hero-actions', { y: 10, opacity: .7 },
          { y: 0, opacity: 1, duration: .5, stagger: .08, clearProps: 'transform,opacity' }, .28);
    }
    for (const target of document.querySelectorAll<HTMLElement>('.reveal')) {
      // Never hide content completely; keep keyboard and anchor navigation usable.
      const tween = gsap.fromTo(target, { y: 14, opacity: .72 }, {
        y: 0, opacity: 1, duration: .65, ease: 'power2.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: target, start: 'top 92%', once: true },
      });
      animations.set(target, tween);
    }

    function revealOnFocus(event: FocusEvent) {
      if (!(event.target instanceof Element)) return;
      for (const [element, tween] of animations) {
        if (element.contains(event.target)) tween.progress(1);
      }
    }
    document.addEventListener('focusin', revealOnFocus);
    root.dataset.motion = 'active';
    let active = true;
    void document.fonts.ready.then(() => { if (active) ScrollTrigger.refresh(); });
    return () => {
      active = false;
      delete root.dataset.motion;
      document.removeEventListener('focusin', revealOnFocus);
      animations.clear();
    };
  });

  // Keep heavier continuous motion on larger fine-pointer screens.
  media.add('(min-width: 1001px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    if (!document.querySelector('.focus-athlete')) return;
    gsap.fromTo('.focus-athlete', { y: 0 }, {
      y: -8, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6 },
    });
  });

  // Browsers restore the page from bfcache; keep the context in that case.
  window.addEventListener('pagehide', event => { if (!event.persisted) media.revert(); });
}
