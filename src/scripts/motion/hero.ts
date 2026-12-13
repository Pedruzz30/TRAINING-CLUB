import { gsap } from 'gsap';
import { motion } from './tokens';

export function enterHero(hero: HTMLElement): gsap.core.Timeline {
  const targets = gsap.utils.selector(hero);
  const desktop = matchMedia('(min-width: 1001px)').matches;
  const travel = desktop ? motion.distance.deep : motion.distance.compact;
  const { duration, ease, mask, stagger } = motion;
  const intro = gsap.timeline({ defaults: { ease: ease.arrive } });

  intro.addLabel('image', .055).addLabel('copy', .23)
    .from(targets('.focus-masthead > span'), {
      y: 5, duration: duration.text, stagger: stagger.detail, clearProps: 'transform',
    }, 0)
    .fromTo(targets('.focus-word'), {
      clipPath: desktop ? 'inset(5% -2% 39%)' : 'inset(3% -2% 25%)',
    }, {
      clipPath: mask.textOpen, duration: duration.cinema, clearProps: 'clipPath',
    }, 'image')
    .fromTo(targets('.runner-artwork'), { x: -travel, clipPath: 'inset(0 0 0 12%)' }, {
      x: 0, clipPath: mask.imageOpen, duration: duration.image, clearProps: 'transform,clipPath',
    }, 'image+=.12')
    .from(targets('.focus-mark path'), {
      opacity: .25, duration: duration.image, clearProps: 'opacity',
    }, 'image+=.22')
    .from(targets('.focus-stage-note, .focus-art-label'), {
      x: -motion.distance.compact, duration: duration.text, stagger: stagger.detail, clearProps: 'transform',
    }, 'image+=.32')
    .from(targets('.hero-line, .focus-copy p'), {
      y: motion.distance.compact, duration: duration.text, stagger: stagger.line, clearProps: 'transform',
    }, 'copy')
    .from(targets('.focus-actions svg'), {
      x: -6, duration: duration.text, stagger: stagger.line, clearProps: 'transform',
    }, 'copy+=.15');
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
    .to(targets('.focus-background'), { scale: 1.035, y: parallax.backdrop }, 0)
    .to(targets('.focus-word'), { y: -parallax.title }, 0)
    .to(targets('.focus-mark'), { y: parallax.mark, x: -parallax.mark }, 0);
}
