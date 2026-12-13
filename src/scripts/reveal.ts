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
    const animations = new Map<HTMLElement, gsap.core.Animation>();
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
      if (target.closest('.experience')) {
        const timeline = gsap.timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: { trigger: target, start: 'top 94%', once: true },
        });
        const lines = target.querySelectorAll('.experience-title-line');
        const rule = target.querySelector('.experience-rule');
        const artwork = target.querySelector('.art-motion');
        if (lines.length) {
          timeline.fromTo(lines, { y: 14, opacity: .8, clipPath: 'inset(0 0 8% 0)' },
            { y: 0, opacity: 1, clipPath: 'inset(0)', duration: .62, stagger: .12, clearProps: 'transform,opacity,clipPath' }, 0);
        }
        if (rule) timeline.fromTo(rule, { scaleX: .2 }, { scaleX: 1, duration: .7, clearProps: 'transform' }, 0);
        if (artwork) timeline.fromTo(artwork, { clipPath: 'inset(0 9% 0 0)', opacity: .75 },
          { clipPath: 'inset(0)', opacity: 1, duration: .8, clearProps: 'clipPath,opacity' }, target.classList.contains('experience-performance') ? .12 : 0);
        const details = target.querySelectorAll('.experience-copy, .experience-caption, .story-heading, .experience-story p, .experience-signature');
        if (details.length) timeline.fromTo(details, { y: 8, opacity: .8 },
          { y: 0, opacity: 1, duration: .45, stagger: .06, clearProps: 'transform,opacity' }, .15);
        animations.set(target, timeline);
        continue;
      }
      if (target.closest('.discipline')) {
        const timeline = gsap.timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: { trigger: target, start: 'top 94%', once: true },
        });
        const title = target.querySelector('h2');
        const photo = target.querySelector('.discipline-photo-mask');
        const rule = target.querySelector('.discipline-rule');
        const number = target.querySelector('.discipline-number');
        const progress = target.querySelector('.discipline-progress');
        if (title) timeline.fromTo(title, { clipPath: 'inset(0 0 14% 0)', opacity: .78, y: 8 },
          { clipPath: 'inset(0)', opacity: 1, y: 0, duration: .64, clearProps: 'transform,opacity,clipPath' }, 0);
        if (photo) timeline.fromTo(photo, { clipPath: 'inset(0 8% 0 0)', opacity: .8 },
          { clipPath: 'inset(0)', opacity: 1, duration: .72, clearProps: 'clipPath,opacity' }, 0);
        if (rule) timeline.fromTo(rule, { scaleX: .3 }, { scaleX: 1, duration: .55, clearProps: 'transform' }, 0);
        if (number) timeline.fromTo(number, { y: 8, opacity: .7 }, { y: 0, opacity: 1, duration: .48, clearProps: 'transform,opacity' }, .1);
        if (progress) timeline.fromTo(progress, { strokeDasharray: '1 1', strokeDashoffset: .85 },
          { strokeDashoffset: 0, duration: .9, clearProps: 'strokeDasharray,strokeDashoffset' }, 0);
        if (!title && !photo && !rule && !number && !progress) timeline.fromTo(target, { opacity: .85 }, { opacity: 1, duration: .35, clearProps: 'opacity' });
        animations.set(target, timeline);
        continue;
      }
      // Preserve the contrast of dark editorial text on the light chapters.
      const opacity = target.closest('.evolution-archive, .founder-preview') ? 1 : .72;
      const tween = gsap.fromTo(target, { y: 14, opacity }, {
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

  media.add('(min-width: 1001px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const disciplinePhoto = document.querySelector('.discipline-photo-mask picture');
    if (disciplinePhoto) gsap.fromTo(disciplinePhoto, { y: -6 }, { y: 6, ease: 'none',
      scrollTrigger: { trigger: '.discipline-photo', start: 'top bottom', end: 'bottom top', scrub: .5 },
    });
    // The inner illustration moves independently of the reveal mask and hover layer.
    for (const artwork of document.querySelectorAll<HTMLElement>('.experience .experience-artwork:not(.performance) .art-visual')) {
      const graphic = artwork.querySelector('.equipment-study, picture');
      if (!graphic) continue;
      gsap.fromTo(graphic, { y: -6 }, { y: 6, ease: 'none',
        scrollTrigger: { trigger: artwork, start: 'top bottom', end: 'bottom top', scrub: .5 },
      });
    }
  });

  // Browsers restore the page from bfcache; keep the context in that case.
  window.addEventListener('pagehide', event => { if (!event.persisted) media.revert(); });
}
