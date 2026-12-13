# LUCAND · Fase 03 de movimento

## Inventário da Fase 02

| Área | Movimento atual | Implementação |
| --- | --- | --- |
| FOCO | Entrada do masthead, palavra, marca, atleta, linhas e ações | Timeline GSAP de entrada, condicionada à posição inicial e à ausência de fragmento |
| Essência | Revelação de linhas, réguas, arte e detalhes | Timeline por bloco com ScrollTrigger de execução única. Camadas internas têm parallax leve no desktop com ponteiro preciso |
| Disciplina | Revelação de título, fotografia, régua, número e traço de progresso | Timeline por bloco. Parallax na fotografia em desktop com ponteiro preciso, separado da máscara |
| Resultados, fundador, manifesto e FAQ | Revelações suaves em elementos `.reveal` | Tweens GSAP disparados uma vez. O Archive também tem transição CSS na troca manual de caso |
| Navegação, rodapé e botões | Transições de menu e estados de interação | CSS. O Magnetic Button aplica deslocamento de até 14 px ao ícone |
| Capítulos | Correção curta após inatividade de uma rolagem nativa | Scroll Assist em TypeScript e `requestAnimationFrame`. O header dimensiona a área dos capítulos e o deslocamento de âncoras |
| Campanha audiovisual | Componente de vídeo preparado para mídia aprovada | Componente fora da página atual. FOCO usa as camadas de imagem |

## Arquitetura e ciclo de vida

`src/layouts/BaseLayout.astro` inicializa a medição do cabeçalho e o módulo `src/scripts/reveal.ts`. O módulo registra ScrollTrigger e agrupa a revelação e o parallax em dois ramos de `gsap.matchMedia()`. A saída da consulta reverte tweens e estilos geridos pelo contexto. O callback de revelação remove o listener de foco e impede que `document.fonts.ready` atualize um contexto revertido. `pagehide` reverte a instância quando a página sai sem entrar no bfcache. O foco em conteúdo em movimento leva a animação ao fim.

Organize a expansão com uma timeline por seção somente onde houver sequência editorial própria. Receba o elemento da seção como escopo dos seletores. Elementos internos podem receber transformações, enquanto o bloco que define a geometria do gatilho mantém posição estável. Use o contexto do próprio `gsap.matchMedia()` para registrar recursos síncronos. Se um módulo posteriormente precisar de trabalho assíncrono, registre criações tardias no contexto e vincule cancelamento, listeners e observers ao seu descarte.

## Integração e limites

- Preserve HTML visível no primeiro paint. Links profundos e restauração do histórico devem saltar a entrada da Hero. Preserve a leitura de todos os casos sem JavaScript e a navegação por teclado.
- Use desktop com ponteiro preciso como escopo inicial para efeitos contínuos. Use disparos simples e layout estável no touch. Em `prefers-reduced-motion: reduce`, reverta o contexto e mantenha âncoras, menu, FAQ e carrossel operáveis por seus controles nativos.
- O Scroll Assist mantém a responsabilidade pela pequena correção após o gesto. ScrollTrigger acompanha a posição nativa. Qualquer proposta de `pin`, rolagem programática ou seção que muda de altura durante um gesto exige validar ambos os sentidos, o cancelamento, o rodapé e os links internos antes de seguir.
- Priorize `transform` e `opacity` em camadas internas. Compare o custo de `clip-path` em fotos grandes, `stroke-dashoffset` no traço e o custo de composição em resoluções altas. Evite `will-change` permanente. Use a atualização automática do ScrollTrigger e solicite `refresh()` somente após mudança estrutural mensurável, como fontes prontas ou abertura de conteúdo que altera posições de gatilhos.
- Use como metas de campo LCP até 2,5 s, INP até 200 ms e CLS até 0,1. Em laboratório, compare a mediana com a Fase 02 no mesmo dispositivo e condição de rede. Investigue aumentos de JS inicial e tarefas de thread principal superiores a 50 ms. Inspecione lacunas de frames durante wheel, toque e resize com os painéis de Performance e Layers.

## Sequência de implementação

1. Grave referências de interação da Fase 02 com movimento ativo, reduzido e sem JavaScript. Use desktop, touch, viewport curto, links profundos e histórico.
2. Experimente uma única timeline em uma seção com camadas independentes. Valide foco, leitura, mudança ao vivo de preferência e resize antes de estender aos demais capítulos.
3. Verifique âncoras, fronteiras do Scroll Assist, menu aberto, carrossel populado, FAQ expandida e retorno via bfcache em cada adição. Investigue medições em dispositivos físicos antes de introduzir scrub adicional ou pin.
4. Compare screenshots estáticos e perfis de frame e de rede. Revise regressões de contraste durante transições e registre o impacto por seção para permitir reversão localizada.
