# Section 02 — A experiência LUCAND
Approved design: ivory canvas, two-line editorial title, a wide hero photo of the gym environment and two smaller asymmetric photo stories for strength and performance. Retain the existing #essencia anchor and link to #treinamento.

## Asset handoff
- Environment: landscape 16:9 display (4:3 crop on narrow screens). Produce a 16:9 photo of the actual club when possible, or a clearly labeled conceptual gym atmosphere.
- Strength: 3:4 portrait composition (4:5 crop on narrow screens) of an athlete training with free weights.
- Performance: 4:3 composition of a different athlete doing functional or conditioning exercise.
- Preserve muted olive / charcoal / ivory palette and natural skin tones. No embedded typography.
- Committed AI-generated campaign masters: assets/GymPhoto.png (environment), assets/Man.png (strength), assets/Girl.png (performance). They are explicitly labeled conceptual, not photos of actual facilities.
- src/data/experience.ts maps the committed PNG masters to panels and allows optional WebP overrides. Astro Picture generates lazy-loaded responsive AVIF/WebP variants; source PNGs are not served by the panels. Keep captions and fixed aspect ratios to avoid layout shifts.
- Confirm real facilities, modalities and other factual claims with the founder before publishing.
- Hero and navigation remain unchanged. Subsequent chapter numbers are advanced by one.

## Refinement
- Twelve-column editorial stories, five-column portrait and six-column landscape separated by one column, stepped offset. Single column on narrow screens.
- Brand signature and progression-inspired line details, matte equipment studies, high-contrast CTA focus.
- Section-specific GSAP timelines for heading, line, image reveal and captions. Desktop-only subtle parallax; no scroll locking, no video, no new dependency. Reduced motion and no-JS remain static.
- Hero artwork, navigation and mobile layout preserved. The 1440 × 900 desktop caption wrapped onto a third line; the wide-layout text wrapping and font scale were adjusted without relaxing the existing regression test.
- Final photo approval, real-device visual inspection and Lighthouse remain distinct from automated browser checks. No production deploy.

## Automatic media activation
The three PNG masters in assets/ are active by default. Optional overrides environment.webp, strength.webp and performance.webp in assets/experience take precedence. Photos remain explicitly conceptual. No runtime CDN or external image requests. A small desktop overscan prevents exposed edges during image parallax.

## Validation
The experience visual test captures desktop and mobile screenshots and checks bounds, image states, alt text, lazy loading, decoding and a 450 KiB total transfer budget for the three delivered image responses when transfer timing is available. CI requires all three committed images to render, checks source aspect ratios and delivered formats, and captures actual desktop and mobile layouts. A passing test does not approve conceptual photos as real facilities or represent Lighthouse certification.
