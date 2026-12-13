import { gsap } from 'gsap';
import { motion } from './tokens';

type Chapter = (selector: string, add: (timeline: gsap.core.Timeline, targets: ReturnType<typeof gsap.utils.selector>) => void) => void;

export const chapters: Record<string, (beat: Chapter, wide: boolean, travel: number) => void> = {
  essencia(beat, wide, travel) {
    beat('.experience-chapter', (tl, $) => {
      rule(tl, $('.experience-rule'));
      rise(tl, $('span:not(.experience-rule)'), travel / 2, .05);
    });
    beat('.experience-heading', (tl, $) => {
      text(tl, $('.experience-title-line'), travel);
      rise(tl, $('.experience-copy p, .experience-cta svg'), travel / 2, .22);
    });
    beat('.experience-environment', (tl, $) => {
      picture(tl, $('.art-motion'), $('.art-visual picture'), wide);
      rise(tl, $('.experience-caption'), travel / 2, .33);
    });
    beat(wide ? '.experience-stories' : '.experience-story', (tl, $) => {
      picture(tl, $('.art-motion'), $('.art-visual picture'), wide);
      rise(tl, $('.story-index, .story-heading, .experience-story-copy p'), travel, .18);
    });
    beat('.experience-footer', (tl, $) => rise(tl, $('.experience-signature, p'), travel / 2));
  },
  treinamento(beat, wide, travel) {
    beat('.discipline-chapter', (tl, $) => {
      rule(tl, $('.discipline-rule'));
      rise(tl, $('.eyebrow, .micro'), travel / 2, .09);
    });
    beat('.discipline-heading', (tl, $) => {
      text(tl, $('h2'), travel);
      rise(tl, $('p'), travel / 2, .2);
    });
    beat('.discipline-figure', (tl, $) => {
      picture(tl, $('.discipline-photo-mask'), $('.discipline-photo-mask picture'), wide, true);
      rise(tl, $('.discipline-photo-index, figcaption'), travel / 2, .32);
    });
    beat(wide ? '.discipline-pillars' : '.discipline-pillar', (tl, $) => {
      rule(tl, $('.discipline-rule'));
      rise(tl, $('.discipline-number'), travel, .07, motion.stagger.group);
      rise(tl, $('h3'), travel, .13, motion.stagger.group);
      rise(tl, $('p'), travel / 2, .19, motion.stagger.group);
    });
    beat('.discipline-conclusion', (tl, $) => {
      text(tl, $('h3'), travel);
      if (!wide || !matchMedia('(pointer: fine)').matches) tl.fromTo($('.discipline-progress'), { strokeDasharray: '1 1', strokeDashoffset: .95 }, {
        strokeDashoffset: 0, duration: motion.duration.cinema, clearProps: 'strokeDasharray,strokeDashoffset',
      }, .12);
    });
    beat('.discipline-footer', (tl, $) => rise(tl, $('span, svg'), travel / 2));
  },
  resultados(beat, wide, travel) {
    beat('.results-masthead, .results-signature', (tl, $) => rise(tl, $('span'), travel / 2));
    beat('.results-heading', (tl, $) => {
      text(tl, $('h2'), travel);
      rise(tl, $('.results-heading-copy h3, .results-heading-copy p'), travel, .19);
    });
    beat('.results-archive', (tl, $) => {
      picture(tl, $('.result-case:not([hidden]) .result-figure'), [], wide);
      rise(tl, $('.result-case:not([hidden]) .result-index, .result-case:not([hidden]) h3'), travel / 2, .12);
      rise(tl, $('.result-case:not([hidden]) .result-facts > div'), travel / 2, .22);
    });
  },
  fundador(beat, wide, travel) {
    beat('.chapter-line, .founder-signature', (tl, $) => rise(tl, $('span'), travel / 2));
    beat('.founder-portrait', (tl, $) => {
      picture(tl, $('.portrait-frame'), $('.portrait-frame picture'), wide, true);
      rise(tl, $('figcaption'), travel / 2, .25);
    });
    beat('.founder-profile', (tl, $) => {
      text(tl, $('.founder-name-line, h2 em'), travel * .75);
      rise(tl, $('.founder-role, .founder-story p, .founder-contact svg'), travel / 3, .2);
    });
  },
  contato(beat, _wide, travel) {
    beat('.chapter-line', (tl, $) => rise(tl, $('span'), travel / 2));
    beat('.manifesto-title', (tl, $) => text(tl, $('.manifesto-line'), travel * 1.2));
    beat('.manifesto-bottom', (tl, $) => rise(tl, $('p, svg'), travel, .06));
  },
  informacoes(beat, _wide, travel) {
    beat('.chapter-line', (tl, $) => rise(tl, $('span'), travel / 2));
    beat('.faq-copy', (tl, $) => {
      text(tl, $('h2'), travel * .45);
      rise(tl, $('p'), travel / 3, .16);
    });
    beat('.faq-list', (tl, $) => rise(tl, $('.faq-number, .faq-question'), travel / 3, 0, motion.stagger.detail));
  },
  rodape(beat, wide, travel) {
    beat('.closing-masthead', (tl, $) => rise(tl, $('.closing-edition, :scope > span:last-child'), travel / 2));
    beat('.closing-statement', (tl, $) => {
      text(tl, $('.closing-headline'), travel);
      rise(tl, $('.closing-description, .closing-social .closing-arrow'), travel / 2, .2);
    });
    beat('.closing-nav', (tl, $) => rise(tl, $('li span'), travel / 2, .06));
    beat('.closing-signature', (tl, $) => rise(tl, $('.closing-signature-meta > span'), travel / 2));
    beat('.closing-brand-art', (tl, $) => {
      tl.fromTo($('.closing-word'), {
        clipPath: wide ? 'inset(84% -2% -3%)' : 'inset(53% -2% -3%)',
      }, {
        clipPath: motion.mask.textOpen, duration: motion.duration.cinema, clearProps: 'clipPath',
      }, 0);
      rise(tl, $('.closing-emblem'), travel * 1.25, .38);
    });
    beat('.closing-bottom', (tl, $) => rise(tl, $('.closing-credit > *'), travel / 2, .08));
  },
};

function rise(tl: gsap.core.Timeline, targets: Element[], y: number, at = 0, stagger = motion.stagger.detail): void {
  if (targets.length) tl.fromTo(targets, { y }, { y: 0, duration: motion.duration.text, stagger, clearProps: 'transform' }, at);
}

function text(tl: gsap.core.Timeline, targets: Element[], y: number): void {
  tl.fromTo(targets, { y, clipPath: y >= 24 ? motion.mask.textBottom : motion.mask.textCompact }, {
    y: 0, clipPath: motion.mask.textOpen,
    duration: motion.duration.reveal, stagger: motion.stagger.line, clearProps: 'transform,clipPath',
  }, 0);
}

function picture(tl: gsap.core.Timeline, frames: Element[], photos: Element[], wide: boolean, reverse = false): void {
  if (!frames.length) return;
  const clipPath = wide ? reverse ? motion.mask.imageReverse : motion.mask.imageStart : 'inset(0 30% 0 0)';
  tl.fromTo(frames, { clipPath }, {
    clipPath: motion.mask.imageOpen, duration: motion.duration.image, ease: motion.ease.photo,
    stagger: motion.stagger.group, clearProps: 'clipPath',
  }, 0);
  if (wide && photos.length) {
    tl.fromTo(photos, { scale: 1.12 }, {
      scale: 1, duration: motion.duration.image, stagger: motion.stagger.group, clearProps: 'transform',
    }, 0);
  }
}

function rule(tl: gsap.core.Timeline, targets: Element[]): void {
  tl.fromTo(targets, { scaleX: .12 }, {
    scaleX: 1, duration: motion.duration.reveal, ease: motion.ease.draw, transformOrigin: 'left center',
    stagger: motion.stagger.group, clearProps: 'transform,transformOrigin',
  }, 0);
}
