import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { chapters } from './motion/editorial';
import { enterHero, leaveHero } from './motion/hero';
import { motion } from './motion/tokens';

let initialized = false;

export function initReveal(): void {
  if (initialized) return;
  initialized = true;
  gsap.registerPlugin(ScrollTrigger);

  const root = document.documentElement;
  const media = gsap.matchMedia();
  const hero = document.querySelector<HTMLElement>('.focus-hero');
  const initialHash = location.hash;
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  const preference = '(prefers-reduced-motion: no-preference)';
  // Never rewind an already painted Hero if the early staging deadline elapsed.
  let openingAvailable = root.hasAttribute('data-hero-pending')
    && (!initialHash || initialHash === '#inicio')
    && (navigation?.type === 'navigate' || navigation?.type === 'reload') && scrollY < 80;
  const played = new WeakSet<Element>();

  media.add(preference, context => {
    // Choose the editorial staging once. Responsive CSS remains in charge of layout.
    const wide = matchMedia('(min-width: 1001px)').matches;
    const travel = wide ? motion.distance.standard
      : matchMedia('(min-width: 701px)').matches ? motion.distance.tablet : motion.distance.compact;
    const running = new Map<HTMLElement, gsap.core.Timeline>();
    const beats = new Map<HTMLElement, (timeline: gsap.core.Timeline) => void>();
    const playOpening = openingAvailable && scrollY < 80;
    openingAvailable = false;

    function finish(target: HTMLElement) {
      observer?.unobserve(target);
      played.add(target);
      running.get(target)?.progress(1);
    }

    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!(target instanceof HTMLElement) || !isIntersecting || played.has(target)) continue;
        observer?.unobserve(target);
        played.add(target);
        const add = beats.get(target);
        if (!add) continue;
        // Observer callbacks run outside the original matchMedia registration.
        context.add(() => {
          const timeline = gsap.timeline({
            defaults: { ease: motion.ease.arrive },
            onComplete: () => { running.delete(target); },
          });
          if (target.hasAttribute('data-motion-rule')) {
            timeline.fromTo(target, { '--rule-progress': .08 }, {
              '--rule-progress': 1, duration: motion.duration.reveal, clearProps: '--rule-progress',
            }, 0);
          }
          running.set(target, timeline);
          add(timeline);
        });
      }
    }, { rootMargin: '0px 0px -7% 0px' }) : undefined;

    const fragment = document.getElementById(initialHash.slice(1));
    for (const [id, arrange] of Object.entries(chapters)) {
      const chapter = document.getElementById(id);
      if (!chapter || chapter === fragment) continue;
      arrange((selector, add) => {
        for (const target of chapter.querySelectorAll<HTMLElement>(selector)) {
          if (played.has(target)) continue;
          beats.set(target, timeline => add(timeline, gsap.utils.selector(target)));
          observer?.observe(target);
        }
      }, wide, travel);
    }

    if (hero && playOpening) {
      const timeline = enterHero(hero);
      timeline.eventCallback('onComplete', () => {
        delete hero.dataset.motionOpening;
        running.delete(hero);
      });
      hero.dataset.motionOpening = '';
      running.set(hero, timeline);
    }
    root.removeAttribute('data-hero-pending');

    const finishFocused = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      for (const target of new Set([...beats.keys(), ...running.keys()])) {
        if (target.contains(event.target)) finish(target);
      }
    };
    // A native click must be actionable even during the opening.
    const finishOpening = () => { if (hero && running.has(hero)) finish(hero); };
    document.addEventListener('focusin', finishFocused);
    window.addEventListener('hashchange', finishOpening);
    for (const target of beats.keys()) {
      if (target.contains(document.activeElement)) finish(target);
    }

    root.dataset.motion = 'active';
    return () => {
      observer?.disconnect();
      beats.clear();
      running.clear();
      document.removeEventListener('focusin', finishFocused);
      window.removeEventListener('hashchange', finishOpening);
      delete root.dataset.motion;
      if (hero) delete hero.dataset.motionOpening;
    };
  });

  media.add(`(min-width: 1001px) and (pointer: fine) and ${preference}`, () => {
    if (hero) leaveHero(hero);
    // Inner layers own scroll depth. Masks and hover scaling stay on their parents.
    for (const frame of document.querySelectorAll<HTMLElement>(
      '.experience-artwork:not(.performance), .discipline-photo, .portrait-frame[data-portrait="approved"]',
    )) {
      const photo = frame.querySelector('img, .equipment-study');
      if (!photo) continue;
      gsap.fromTo(photo, { yPercent: -motion.parallax.photoPercent, scale: 1.08 }, {
        yPercent: motion.parallax.photoPercent, scale: 1.024, ease: 'none',
        scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: motion.parallax.scrub },
      });
    }
    // The conceptual progress illustration follows the user's scroll in both
    // directions. No readable text or clickable target depends on scrub.
    const graph = document.querySelector('.discipline-progress');
    if (graph) gsap.fromTo(graph, { strokeDasharray: '1 1', strokeDashoffset: 1 }, {
      strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: graph, start: 'top 94%', end: 'top 58%', scrub: motion.parallax.scrub },
    });
    const mark = document.querySelector('#contato .huge-mark');
    if (mark) gsap.fromTo(mark, { y: -motion.parallax.mark }, {
      y: motion.parallax.mark, ease: 'none',
      scrollTrigger: { trigger: '#contato', start: 'top bottom', end: 'bottom top', scrub: motion.parallax.scrub },
    });

    let active = true;
    void document.fonts.ready.then(() => { if (active) ScrollTrigger.refresh(); });
    return () => { active = false; };
  });

  // A change from initially reduced motion must never launch a late opening.
  root.removeAttribute('data-hero-pending');
  openingAvailable = false;
  window.addEventListener('pagehide', event => { if (!event.persisted) media.revert(); });
}
