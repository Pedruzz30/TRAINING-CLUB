/** Expressive motion; small interface feedback stays deliberately restrained. */
export const motion = {
  duration: { detail: .24, text: .62, reveal: .94, image: 1.12, cinema: 1.38 },
  ease: { arrive: 'power3.out', photo: 'power3.inOut', draw: 'power2.out' },
  stagger: { detail: .065, line: .14, group: .18 },
  distance: { compact: 14, tablet: 22, standard: 38, deep: 68 },
  parallax: { photoPercent: 3.25, mark: 36, title: 48, backdrop: 42, scrub: .65 },
  mask: {
    textOpen: 'inset(-5% -3% -10%)',
    textBottom: 'inset(-5% -3% 64%)',
    textCompact: 'inset(-5% -3% 38%)',
    imageOpen: 'inset(0%)',
    imageStart: 'inset(0 76% 0 0)',
    imageReverse: 'inset(0 0 0 72%)',
  },
};
