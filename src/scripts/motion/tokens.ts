export const motion = {
  duration: { detail: .24, text: .46, reveal: .66, image: .78, cinema: .98 },
  ease: { arrive: 'power3.out', photo: 'power2.inOut', draw: 'power2.out' },
  stagger: { detail: .045, line: .085, group: .12 },
  distance: { compact: 6, tablet: 9, standard: 12, deep: 18 },
  parallax: { photoPercent: 1.05, mark: 12, title: 15, backdrop: 18, scrub: .55 },
  mask: {
    textOpen: 'inset(-5% -3% -10%)',
    textBottom: 'inset(-5% -3% 27%)',
    imageOpen: 'inset(0%)',
    imageStart: 'inset(0 32% 0 0)',
    imageReverse: 'inset(0 0 0 25%)',
  },
};
