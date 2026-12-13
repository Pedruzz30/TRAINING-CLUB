# LUCAND · Fase 03 de motion design

## Direção e checkpoint

A Fase 03 começou no checkpoint local `9c1dc96` da estabilização, na branch `feat/phase-03-motion`. A abertura e o encerramento usam máscaras em direções complementares. Entre eles, fotografia, tipografia, réguas e dados editoriais entram em tempos distintos. A página mantém o HTML renderizado pelo Astro, a paleta, as fontes, as fotografias e a composição final dos capítulos.

## Inventário

| Capítulo | Movimento implementado |
| --- | --- |
| FOCO | A palavra é revelada por máscara vertical. A atleta entra em uma camada própria com máscara e translação horizontal curta, mantendo proporções e postura. Marca, masthead, nota editorial, slogan e ícones dos CTAs têm entradas defasadas. Na saída desktop, o fundo, a palavra e a marca acompanham a rolagem em profundidades diferentes. |
| Evolução Real | Título em duas linhas escalonadas, régua expansiva, máscaras fotográficas direcionais, assentamento da imagem dentro do quadro e cadência independente para Força e Performance. As legendas e textos acompanham o assentamento. Escala de hover e profundidade de rolagem ficam em camadas distintas. |
| Disciplina | Título e foto usam máscaras distintas. Divisórias, 01–03, títulos e descrições recebem entradas coordenadas. A conclusão acompanha o desenho progressivo do traço identificado como ilustração conceitual. |
| Evolution Archive | Título, fotografia, numeração e fatos entram por etapas. Em uma troca manual, uma máscara revela a nova foto e a camada da foto anterior se dissolve. A camada anterior é decorativa e descartada ao terminar, em trocas rápidas ou ao ativar movimento reduzido. Apenas o caso ativo fica acessível. Setas nativas, foco e anúncio de posição permanecem operáveis em qualquer estado. |
| Origem | A máscara revela o retrato ou a reserva visual atual. Os nomes têm entradas independentes e a biografia, a legenda, as réguas e o ícone do CTA seguem a sequência. O parallax do retrato fica condicionado à presença de uma fotografia aprovada. |
| Manifesto | A primeira linha e a frase de ênfase entram em sequência, com uma régua expansiva e chegada coordenada do CTA. A marca de fundo acompanha a rolagem desktop em poucos pixels e usa o mesmo tom aprovado. |
| Informações | Os números e perguntas entram em sequência. O indicador muda entre expansão e fechamento, com sinais de hover, foco e clique. Em navegadores com interpolação de tamanho e `::details-content`, a resposta expande e recolhe em 220 ms. A semântica é do `details` nativo, inclusive sem JavaScript. |
| Closing Edition | Máscara ascendente em LUCAND, chegada independente do emblema, expansão das réguas, ordem editorial nos links numerados e entrada discreta do crédito Space Underground. O botão de retorno usa magnetismo com translação de até 10 px no ícone. |

## Arquitetura e acessibilidade

`src/scripts/motion/tokens.ts` define cadência editorial, duração, curvas, deslocamentos, máscaras e profundidade. Os tokens CSS de feedback, magnetismo e troca de caso ficam em `src/styles/tokens.css`. A entrada FOCO e a saída ligada à rolagem vivem em `motion/hero.ts`. `motion/editorial.ts` organiza os beats por capítulo. Um observer compartilhado cria as timelines locais quando o respectivo bloco se aproxima da área visível. O foco conclui ou dispensa o movimento que afetaria a leitura ou o uso de um controle.

O GSAP 3.15.1 usa `gsap.timeline()`, `gsap.matchMedia()` e o contexto devolvido pelo próprio `matchMedia`. Os callbacks do observer registram suas timelines nesse contexto para que a preferência por movimento reduzido reverta também o trabalho criado de forma assíncrona. ScrollTrigger fica reservado às camadas contínuas da Hero, às fotos e ao símbolo do Manifesto. O scrub de 0,55 s acompanha a posição do navegador. O Scroll Assist conserva o controle da correção após o gesto. Resize, foco, retorno à Hero e links profundos preservam o acesso ao conteúdo. O site carrega ScrollTrigger como único plugin GSAP. [GSAP matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia/), [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/).

SplitText foi avaliado para as manchetes, que já podem ser segmentadas com a marcação editorial e mantêm uma leitura única. Flip foi avaliado para o Archive, cuja troca depende da foto e dos controles com geometria nativa. As curvas de GSAP e o easing CSS atendem aos tempos adotados sem CustomEase. O magnetismo usa uma medição por região ativa e agrupa a atualização do ícone em `requestAnimationFrame`, mantendo a caixa do link estacionária. A implementação usa o equivalente local de atualização de ponteiro, com transições CSS para chegada e retorno. [SplitText](https://gsap.com/docs/v3/Plugins/SplitText/), [Flip](https://gsap.com/docs/v3/Plugins/Flip/), [CustomEase](https://gsap.com/docs/v3/Eases/CustomEase/), [GSAP quickTo](https://gsap.com/docs/v3/GSAP/gsap.quickTo/).

Desktop com ponteiro preciso recebe as camadas contínuas. O desktop de largura ampla também agrupa os painéis lado a lado. Tablet usa deslocamento animado intermediário, e mobile recebe deslocamentos menores, máscaras menos profundas e entradas locais. As fotos e elementos gráficos recebem os maiores cortes. As informações e CTAs preservam contraste e leitura durante as transições. A troca ao vivo para movimento reduzido limpa máscaras, transformações, o magnetismo e as camadas de troca. O site preserva o escape de teclado do Scroll Assist, a navegação por âncoras e a diretiva `noindex,nofollow`.

## Verificação visual e funcional

O checkout da Fase 02 foi recompilado em uma pasta isolada para comparação visual direta. Em Chromium, as 22 configurações abaixo foram comparadas com a referência em movimento reduzido. Nenhuma apresentou overflow horizontal, títulos com largura excedente ou alteração na altura medida dos sete capítulos e do rodapé. O fragmento `#resultados` alinhou ao cabeçalho em todos os casos. Capturas das oito áreas em 390 × 844 e 1440 × 900 tiveram zero pixels acima do limiar de diferença de dez níveis RGB após ajustar o indicador da FAQ para preservar sua caixa original. A captura dos frames de FOCO e Closing Edition registrou as máscaras durante a execução.

| Perfil | Largura × altura em CSS px |
| --- | --- |
| Mobile | 320×568, 360×640, 375×667, 390×844, 414×896, 430×932 |
| Tablet | 768×1024, 820×1180, 1024×768 |
| Desktop | 1280×720, 1366×768, 1440×900, 1600×900, 1920×1080, 2560×1440, 3440×1440, 3840×2160 |
| Altura reduzida e reflow | 701×400, 1366×420, 640×360, 390×256, 1024×500 |

Os testes novos exercitam a abertura em navegação fresca, o cancelamento da abertura pela preferência do sistema, resize, retorno ao topo, fragmento direto, máscara do rodapé, posição fixa do link magnético, FAQ por teclado e troca rápida de três registros sintéticos. Os testes existentes mantêm cobertura de zero e um caso, ausência de JavaScript, indicador magnético da Hero, capítulos e navegabilidade com a roda. O teste de Scroll Assist agora também pressiona Home durante uma correção ativa e espera o navegador chegar ao topo.

| Verificação local | Baseline | Fase 03 |
| --- | --- | --- |
| Astro Check | 0 erros, avisos e sugestões | 0 erros, avisos e sugestões |
| Build de produção | Aprovado | Aprovado |
| Playwright | 65 aprovados, 5 skips, 0 falhas | 81 aprovados, 5 skips, 0 falhas |

Dos 81 aprovados, 73 usaram Chromium com os perfis desktop e Pixel 7 emulado. Firefox e WebKit executaram quatro testes dirigidos cada. Os cinco skips desktop no perfil mobile são os mesmos da Fase 02. A primeira suíte completa expôs uma corrida do teste que procurava o marcador transitório da abertura no Firefox. O teste final registra cada início por mutação do DOM, verifica que só ocorreu uma vez e confirma a ausência de entrada em link profundo. O log verificado está em `playwright-report/phase-03-verified-quality.log`.

## Performance e acessibilidade

O checkpoint e a Fase 03 foram medidos com Lighthouse 13.8.0 e Chrome headless 158, em previews estáticos do Astro no mesmo Windows, com uma coleta por build em cada perfil. A coleta publicada na Fase 02 tinha desempenho 97 mobile e 99 desktop. A coluna do checkpoint abaixo é uma nova medição com a mesma metodologia nesta sessão.

| Métrica | Checkpoint mobile | Fase 03 mobile | Checkpoint desktop | Fase 03 desktop |
| --- | ---: | ---: | ---: | ---: |
| Performance | 98 | 100 | 99 | 99 |
| Acessibilidade | 100 | 100 | 100 | 100 |
| Boas práticas | 100 | 100 | 100 | 100 |
| SEO em apresentação | 66 | 66 | 66 | 66 |
| LCP | 1.533 ms | 1.141 ms | 437 ms | 438 ms |
| FCP | 1.458 ms | 916 ms | 257 ms | 258 ms |
| CLS | 0,057 | 0,056 | 0,062 | 0,062 |
| TBT | 121 ms | 20 ms | 0 ms | 0 ms |
| Trabalho total na thread principal | 1.195 ms | 1.523 ms | 352 ms | 373 ms |
| JavaScript transferido | 46.768 B | 48.709 B | 46.768 B | 48.709 B |
| CSS transferido | 19.988 B | 20.704 B | 19.988 B | 20.704 B |
| Total transferido | 498.543 B | 501.226 B | 401.251 B | 403.934 B |

O acréscimo de transferência foi 2.683 B por perfil, incluindo 1.941 B de JavaScript. O LCP desktop e o CLS ficaram próximos à referência. A amostra mobile teve menos tempo de bloqueio e mais trabalho total na thread principal. As medições são de laboratório e ainda não caracterizam o custo de uma sessão longa de rolagem ou a responsividade em dispositivos físicos. O índice de acessibilidade automatizado ficou em 100, complementado pelos testes de foco, teclado, textos visíveis, movimento reduzido e HTML sem JavaScript.

## Reprodução

```powershell
npm.cmd ci
npx.cmd playwright install chromium firefox webkit
$env:PLAYWRIGHT_CROSS_BROWSER='true'
npm.cmd run quality
```

O perfil padrão de CI continua em Chromium. Com `PLAYWRIGHT_CROSS_BROWSER=true`, o Playwright adiciona os testes específicos de motion em Firefox e WebKit. As capturas e o probe visual desta execução ficam em `playwright-report/phase-03-visual` e `playwright-report/phase-03-visual-probe.mjs`. Os JSON do Lighthouse e os logs de execução ficam em `playwright-report`.

Para repetir a auditoria no Chrome local, execute `npm.cmd run preview -- --ignore-lock --host 127.0.0.1 --port 4338`. Rode `npx.cmd --yes lighthouse@13.8.0 http://127.0.0.1:4338/ --chrome-flags="--headless --disable-gpu"` e repita com `--preset=desktop`. Para a referência, use o build isolado de `9c1dc96` nas mesmas condições.

## Limitações e próximos passos

A avaliação visual de movimento e as medições foram locais. Safari real, leitor de tela, respostas em dispositivos físicos, INP de campo e composição em GPUs móveis de entrada continuam como pontos de validação. Acompanhar o custo da máscara fotográfica e do scrub em dispositivos físicos antes de ampliar a profundidade. Confirmar a reserva e o parallax do Fundador com o retrato autorizado quando ele for publicado. O código e o checkpoint estão na branch local.
