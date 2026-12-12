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

## FOCO 0.5.1

- O SVG mant?m a propor??o do viewBox. A inclina??o e o ajuste horizontal s?o fixos, com os glifos em Barlow Condensed e o nome acess?vel FOCO. Em telas baixas, a altura dispon?vel tamb?m limita a largura da palavra.
- A corredora usa a altura do palco e preserva a propor??o original. No mobile, a palavra sobe e os controles passam a quebrar conforme o espa?o dispon?vel. O fundo mant?m a textura com um gradiente localizado na legenda.
- A grade reserva a altura intr?nseca da legenda e dos controles. O espa?o restante usa a viewport pequena e a altura medida da navbar e da faixa de pr?via. O ResizeObserver observa a caixa de borda, incluindo altera??es de padding. Sem medi??o, o CSS usa uma reserva de 118 px. Em telas muito baixas ou com texto ampliado, a se??o cresce com o conte?do.
- O build mant?m WebP responsivo com transpar?ncia. A sele??o da variante da corredora considera a altura da viewport em desktop e a largura dispon?vel em mobile. A anima??o de entrada termina ao focar um controle e ? revertida ao ativar movimento reduzido.
