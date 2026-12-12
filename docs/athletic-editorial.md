# Athletic Editorial — 0.5

Approved direction: preserve Athletic Heritage palette, logo and typefaces, but separate editorial photography from live typography and animate independent layers with GSAP.

## Asset handoff
- Hero FOCO: fundo independente `assets/FundoHero.png` (1774 × 887) e atleta recortada `assets/AtletaHero.png` (1199 × 1312, alpha). Ambos são originais aprovados e importados pelo Astro Image, com variantes WebP responsivas. Tipografia SVG em Ivory permanece independente e recebe inclinação editorial. Sem vídeo e sem texto embutido nas imagens.
- Strength: graphic panel until the female strength photograph is approved.
- Endurance: existing runner image is temporary.
- Discipline / constancy: keep the current progress graphic until assets are approved.
- Founder: retain the real historical training record; never replace it with conceptual AI imagery.
- No generated videos required. The optional media component remains in the codebase; the editorial hero does not instantiate it.
- Preserve noindex preview, existing anchor IDs, native FAQ, navigation, and Instagram contact. No claim of actual gym facilities or confirmed launch.
- Validate the layout on desktop and mobile before commissioning final images. Verify reduced motion and keyboard navigation.

## Integração da campanha FOCO
- Fundo decorativo em cobertura total, com gradiente leve para legibilidade; atleta com transparência e sem recorte forçado. Prioridade de carregamento para a corredora.
- Preservar os PNGs originais. O build gera WebP em larguras adequadas a cada tela; não exportar o mockup inteiro como imagem.
- Conferir a palavra, recorte, contraste e composição em 320–2560 px e movimento reduzido; a revisão visual humana continua necessária.

## Vertical viewport fit
Desktop (701px+ width, 560px+ browser height): the hero grid allocates remaining small viewport height after the measured navigation and preview strip. ResizeObserver follows changes in header size; CSS alone provides a conservative 118px fallback. The artwork is contained in the flexible stage and the live type fills the available width with bounded height, independently of the undistorted runner. Compact spacing below 800px. The hero is capped at 960px of content height on tall screens. At very short heights, mobile widths or increased text size, content can grow and scroll rather than being clipped. Test actual CSS viewport sizes, not just physical display resolutions.

The ResizeObserver feature check uses `typeof ResizeObserver === 'function'` to avoid the DOM TypeScript narrowing error in the previous revision. A simplified Chromium layout reproduction passed 11 desktop viewport sizes; this is not a substitute for the full Astro quality suite or review on physical displays.
