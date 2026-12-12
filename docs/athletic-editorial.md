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

- O SVG mantém a proporção do viewBox. A inclinação e o ajuste horizontal são fixos, com os glifos em Barlow Condensed e o nome acessível FOCO. Em telas baixas, a altura disponível também limita a largura da palavra.
- A corredora usa a altura do palco e preserva a proporção original. No mobile, a palavra sobe e os controles passam a quebrar conforme o espaço disponível. O fundo mantém a textura com um gradiente localizado na legenda.
- A grade reserva a altura intrínseca da legenda e dos controles. O espaço restante usa a viewport pequena e a altura medida da navbar e da faixa de prévia. O ResizeObserver observa a caixa de borda, incluindo alterações de padding. Sem medição, o CSS usa uma reserva de 118 px. Em telas muito baixas ou com texto ampliado, a seção cresce com o conteúdo.
- O build mantém WebP responsivo com transparência. A seleção da variante da corredora considera a altura da viewport em desktop e a largura disponível em mobile. A animação de entrada termina ao focar um controle e é revertida ao ativar movimento reduzido.

## Homologação visual

- Execute `npm run quality` para verificar o projeto completo.
- O teste `hero-visual.spec.ts` captura a primeira tela e a Hero completa no build de produção, com fontes e imagens carregadas e movimento reduzido. As capturas não são goldens nem certificam qualidade estética automaticamente.
- O GitHub Actions disponibiliza o artefato `hero-visual-review`, contendo imagens e um JSON com medidas do palco, tipografia, controles e recursos de imagem. Os bytes codificados são medidas dos recursos carregados, não uma medição de velocidade ou Core Web Vitals.
- Revise visualmente todas as capturas antes de homologar a campanha. Preserve a aprovação humana nos monitores reais.

## FOCO 0.6 — Art Direction

A composição abandona o preenchimento horizontal exagerado. A palavra usa a largura natural dos glifos Barlow Condensed, sem scaleX ou textLength, com inclinação de 3 graus e alinhamento à esquerda. Em desktop o SVG ocupa 83% do palco; em mobile recupera 100%. A corredora desloca-se para a direita, mantendo o asset original e a altura disponível. O símbolo em contorno e a iluminação oliva localizada dão profundidade à campanha. O bloco inferior separa slogan, descrição e ações em desktop amplo. A grade vertical, a ordem de foco e as âncoras permanecem. Os testes geométricos passam a verificar a intenção assimétrica explicitamente, preservando as verificações de recorte, transparência, legibilidade e altura.

## FOCO 0.6.1 ? Piso e escala

- O palco limita a altura da composi??o pela largura ?til da mesma grade da navbar. Em desktop, a altura da corredora tamb?m usa a escala que cabe no SVG de FOCO. O token global de largura e o enquadramento assim?trico do s?mbolo permanecem no lugar.
- No PNG de 1199 ? 1312, com limiar alpha de 16/255, a sola inferior chega ? linha 1306. A faixa iluminada do fundo passa por aproximadamente 91% da altura do asset. A composi??o alinha essa faixa ? linha do piso e mant?m a sola alguns pixels acima dela.
- A sombra el?ptica ? projetada no piso, junto ? posi??o da passada. A sombra suave da silhueta separa a corredora dos glifos. A pose est? em fase a?rea e n?o recebe sombra de contato. A entrada anima a opacidade da corredora e da proje??o em conjunto.
- O gradiente atenua o piso atr?s da legenda. As capturas do build e as coordenadas de refer?ncia do piso integram o artefato `hero-visual-review`. O teste geom?trico mede os glifos e encontra a sola pelo alpha do WebP carregado.
