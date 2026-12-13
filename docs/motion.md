# Athletic Heritage — Motion & Typography
## Tipografia
- Display: Barlow Condensed 900, Latin.
- Corpo e interface: Manrope Variable.
- Metadados e números: IBM Plex Mono 400, Latin.
- Fontes via Fontsource, empacotadas localmente; sem chamadas a CDN em runtime.
## Motion
- Hero: timeline GSAP, revelação em duas linhas e entrada coordenada.
- Seções: ScrollTrigger e deslocamento vertical curto, com opacidade parcial nas superfícies escuras. Os capítulos claros preservam a opacidade do texto durante o movimento para manter o contraste.
- Parallax: apenas desktop com ponteiro preciso.
- Menu e botões: CSS, sem JS adicional para animações.
- Preferência reduced-motion: GSAP matchMedia reverte efeitos; CSS desativa transições.
- Navegação por teclado: focar um elemento força a conclusão de sua revelação.
- Conteúdo visível sem JS. Sem scroll hijacking, pinning ou vídeo nesta fase.
## Aceite
- npm run quality: check, build, testes desktop/mobile.
- Conferir 320, 390, 768, 1440 e 2560 px manualmente; imagens e títulos sem recortes indevidos.
- Verificar contrastes, foco, fontes carregadas e ausência de requests externos de fontes.
- Verificar navegação por âncoras, redução de movimento e fluidez em celular real.
- Instalar pelo lockfile com `npm ci`.
- Consultar as medições em [Fase 02](phase-02-audit.md) e o plano em [Fase 03](gsap-phase-03.md).
