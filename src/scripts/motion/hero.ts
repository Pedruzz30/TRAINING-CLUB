import { gsap } from 'gsap';
import { motion } from './tokens';

export function enterHero(hero: HTMLElement): gsap.core.Timeline {
  const targets = gsap.utils.selector(hero);
  const desktop = matchMedia('(min-width: 1001px)').matches;
  const intro = gsap.timeline({ defaults: { ease: 'sine.inOut' } });

  // Keep the complete word and silhouette visible. The typography settles
  // first, followed by the intact runner and its contact shadow. Only artwork
  // is staged before JS; headings, controls and their geometry remain usable.
  intro.fromTo(targets('.focus-word'), { opacity: .38 }, {
    opacity: 1, duration: desktop ? 1.65 : 1.15,
    immediateRender: true, clearProps: 'opacity',
  }, 0)
    .fromTo(targets('.runner-artwork'), {
      x: desktop ? -28 : -10, opacity: .3,
    }, {
      x: 0, opacity: 1, duration: desktop ? 1.45 : 1.05,
      immediateRender: true, clearProps: 'transform,opacity',
    }, desktop ? .28 : .18)
    .fromTo(targets('.focus-floor-shadow'), { opacity: .3 }, {
      opacity: 1, duration: desktop ? 1.45 : 1.05,
      immediateRender: true, clearProps: 'opacity',
    }, desktop ? .28 : .18)
    .from(targets('.hero-line, .focus-copy p'), {
      y: desktop ? 12 : 5, duration: .7, ease: 'power2.out',
      stagger: .08, clearProps: 'transform',
    }, desktop ? .68 : .4);
  return intro;
}

export function leaveHero(hero: HTMLElement): void {
  const targets = gsap.utils.selector(hero);
  const { parallax } = motion;
  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: hero,
      start: 'top top+=80',
      end: 'bottom top',
      scrub: parallax.scrub,
    },
  })
    .to(targets('.focus-background'), { scale: 1.045, y: '+=18', transformOrigin: 'center bottom' }, 0)
    .to(targets('.focus-word'), { y: -parallax.title }, 0)
    .to(targets('.focus-mark'), { y: parallax.mark, x: -parallax.mark * .5 }, 0);
}
