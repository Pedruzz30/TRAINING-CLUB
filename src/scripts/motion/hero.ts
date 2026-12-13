import { gsap } from 'gsap';
import { motion } from './tokens';

export function enterHero(hero: HTMLElement): gsap.core.Timeline {
  const targets = gsap.utils.selector(hero);
  const desktop = matchMedia('(min-width: 1001px)').matches;
  const travel = desktop ? 40 : 14;
  const intro = gsap.timeline({ defaults: { ease: 'power2.out' } });

  // Match the early CSS pose, then reveal the typography and bring the intact
  // athlete into the scene. No horizontal mask across her body.
  intro.fromTo(targets('.focus-word'), {
    clipPath: desktop ? 'inset(-5% -3% 60%)' : 'inset(-5% -3% 36%)',
  }, {
    clipPath: motion.mask.textOpen, duration: desktop ? 1.55 : 1.12,
    ease: 'power2.inOut', immediateRender: true, clearProps: 'clipPath',
  }, 0)
    .fromTo(targets('.runner-artwork'), { x: -travel, opacity: .65 }, {
      x: 0, opacity: 1, duration: desktop ? 1.32 : .96,
      ease: 'power2.inOut', immediateRender: true, clearProps: 'transform,opacity',
    }, desktop ? .34 : .22)
    .from(targets('.focus-masthead > span'), {
      y: desktop ? 8 : 4, duration: .55, stagger: .06, clearProps: 'transform',
    }, 0)
    .from(targets('.focus-stage-note, .focus-art-label'), {
      x: -8, duration: .6, stagger: .06, clearProps: 'transform',
    }, .48)
    .from(targets('.hero-line, .focus-copy p'), {
      y: desktop ? 16 : 8, duration: .72, stagger: .12, clearProps: 'transform',
    }, desktop ? .72 : .46)
    .from(targets('.focus-actions svg'), {
      x: -6, duration: .55, stagger: .08, clearProps: 'transform',
    }, desktop ? .92 : .65);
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
    .to(targets('.focus-background'), { scale: 1.09, y: parallax.backdrop }, 0)
    .to(targets('.focus-word'), { y: -parallax.title }, 0)
    .to(targets('.focus-mark'), { y: parallax.mark, x: -parallax.mark * .5 }, 0);
}
