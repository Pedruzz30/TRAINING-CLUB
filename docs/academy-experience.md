# Section 02 — A experiência LUCAND
Approved design: ivory canvas, two-line editorial title, a wide hero photo of the gym environment and two smaller asymmetric photo stories for strength and performance. Retain the existing #essencia anchor and link to #treinamento.

## Asset handoff
- Environment: landscape 16:9 display (4:3 crop on narrow screens). Produce a 16:9 photo of the actual club when possible, or a clearly labeled conceptual gym atmosphere.
- Strength: 3:4 portrait composition (4:5 crop on narrow screens) of an athlete training with free weights.
- Performance: 4:3 composition of a different athlete doing functional or conditioning exercise.
- Preserve muted olive / charcoal / ivory palette and natural skin tones. No embedded typography.
- Current assets are vector placeholders, explicitly labeled as layout studies, not photos or a facility inventory.
- Pass an approved imported ImageMetadata and descriptive alt text via the optional photo and alt props of ExperienceArtwork.astro. Astro Picture generates lazy-loaded AVIF/WebP responsive variants; do not enable missing assets. Keep captions and fixed aspect ratios to avoid layout shifts.
- Confirm real facilities, modalities and other factual claims with the founder before publishing.
- Hero and navigation remain unchanged. Subsequent chapter numbers are advanced by one.

## Refinement
- Twelve-column editorial stories, five-column portrait and six-column landscape separated by one column, stepped offset. Single column on narrow screens.
- Brand signature and progression-inspired line details, matte equipment studies, high-contrast CTA focus.
- Section-specific GSAP timelines for heading, line, image reveal and captions. Desktop-only subtle parallax; no scroll locking, no video, no new dependency. Reduced motion and no-JS remain static.
- Existing Hero and global CSS preserved. Prior CI has one unrelated desktop Hero proportionality assertion failure; keep it unchanged and investigate separately.
- Final photo review, real-device visual inspection and Lighthouse are pending. No production deploy.
