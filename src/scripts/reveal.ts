import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Progressive enhancement: content is visible in the static HTML/CSS. */
export function initReveal(): void {
  if (!document.querySelector('main')) return;
  gsap.registerPlugin(ScrollTrigger);
  const root = document.documentElement;
  const media = gsap.matchMedia();

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const hero = document.querySelector<HTMLElement>('.focus-hero');
    const animations = new Map<HTMLElement, gsap.core.Tween>();
    let intro: gsap.core.Timeline | undefined;
    // Do not replay the opening on deep links or restored scroll positions.
    if (hero && !location.hash && scrollY < 80) {
      const mark = hero.querySelector<SVGElement>('.focus-mark');
      const markOpacity = mark ? getComputedStyle(mark).opacity : 1;
      intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
      intro.fromTo('.focus-masthead > span', { y: 5, opacity: .7 },
        { y: 0, opacity: 1, duration: .32, stagger: .04, clearProps: 'transform,opacity' }, 0)
        .fromTo('.focus-word', { clipPath: 'inset(16% 0 16% 0)', opacity: .65 },
          { clipPath: 'inset(0%)', opacity: 1, duration: .62, clearProps: 'clipPath,opacity' }, .08)
        .fromTo('.focus-mark', { opacity: 0 }, { opacity: markOpacity, duration: .65, clearProps: 'opacity' }, .12)
        .fromTo('.focus-athlete', { opacity: .6 },
          { opacity: 1, duration: .58, clearProps: 'opacity' }, .18)
        .fromTo('.hero-line', { y: 8, opacity: .72 },
          { y: 0, opacity: 1, duration: .42, clearProps: 'transform,opacity' }, .32)
        .fromTo('.focus-copy p, .focus-actions', { opacity: .76 },
          { opacity: 1, duration: .36, stagger: .05, clearProps: 'opacity' }, .4);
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
      if (hero?.contains(event.target)) intro?.progress(1);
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

  // Browsers restore the page from bfcache; keep the context in that case.
  window.addEventListener('pagehide', event => { if (!event.persisted) media.revert(); });
}
