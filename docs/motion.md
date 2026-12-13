# Athletic Heritage — Motion & Typography v0.3
## Tipografia
- Display: Barlow Condensed 900, Latin.
- Corpo e interface: Manrope Variable.
- Metadados e números: IBM Plex Mono 400, Latin.
- Fontes via Fontsource, empacotadas localmente; sem chamadas a CDN em runtime.
## Motion
- Hero: timeline GSAP, revelação em duas linhas e entrada coordenada.
- Seções: ScrollTrigger, deslocamento vertical curto e opacidade parcial, uma vez.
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
- Gerar package-lock.json e versionar após instalação/validação.
- Lighthouse e regressão visual ainda não executados nesta mudança.
