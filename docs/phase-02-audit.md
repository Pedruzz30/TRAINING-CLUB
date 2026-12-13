# LUCAND · Auditoria da Fase 02

## Resumo executivo

A Fase 02 corrigiu a origem do gesto no Scroll Assist, o salto de layout na inicialização do menu mobile, a navegação em telas baixas, os desvios em links profundos após a troca de fontes e os problemas de contraste e nome acessível detectados pelo Lighthouse. A geometria editorial, as fotografias, as fontes e a paleta aprovadas seguem como referência. O build padrão mantém `noindex,nofollow`.

O trabalho partiu da branch `feat/academy-experience` em `0291c11`, sincronizada com a referência remota local e com o checkout limpo. A página é estática, composta por Astro a partir de componentes de seção, dados institucionais, folhas de estilos globais e locais e interações TypeScript. O ambiente local foi Windows, Node v24.13.1, Astro 7.5.1, GSAP 3.15.1 e Playwright 1.66.0. O GitHub Actions [Quality nº 91](https://github.com/Pedruzz30/TRAINING-CLUB/actions/runs/49168709882), referente ao commit de partida, concluiu com falha na etapa `npm run quality`. As alterações da Fase 02 foram verificadas localmente.

## Achados e decisões

| Gravidade | Evidência e causa | Tratamento |
| --- | --- | --- |
| Alto · defeito | Resultados e Fundador renderizavam texto em contraste insuficiente durante as revelações GSAP. O Lighthouse mediu 3,46:1 para parte dos textos de Resultados e até 2,93:1 no Fundador. | Manter a opacidade dos capítulos claros durante o movimento e remover o fade da troca manual de caso. Preservar o deslocamento, as cores e a composição. |
| Alto · defeito | A navegação mobile iniciava expandida e recolhia quando o script executava. Com rede e CPU limitadas, essa mudança marcou 0,314 de CLS em três amostras. | Manter a altura do menu recolhido desde o primeiro paint com JavaScript. Usar navegação no fluxo com `noscript` em telas estreitas. |
| Médio · defeito | O Chromium já tinha rolado 120 px ao entregar o evento `wheel` passivo. O código gravava essa posição como origem e descartava o gesto ao observar ausência de deslocamento posterior. | Usar a posição do último evento de rolagem para o início da roda e a posição atual no início do toque. Manter a janela de correção, a desaceleração e as interrupções existentes. |
| Médio · fragilidade de teste | O Archive estava entre o Treinamento e o Fundador. O Astro emitiu um elemento `script` como irmão de `#resultados`, o que invalidou o teste baseado em irmãos imediatos. | Verificar adjacência na sequência de capítulos sem alterar os testes de conteúdo, geometria e presença dos links. |
| Médio · defeito | A lista aberta ultrapassava a altura disponível em uma tela de 390 × 256. A navegação sem JavaScript ainda dependia de um offset de 140 px para um painel de altura variável. | Permitir rolagem interna da lista e reservar o offset medido para o header sticky. Tornar o header estático no mobile sem JavaScript. |
| Médio · defeito | Em Chrome e Edge, a mudança de geometria durante a troca de fontes podia deixar `#resultados` 11 px atrás do header no desktop. | Corrigir apenas um desalinhamento inicial de até 24 px após as fontes, com cancelamento por interação e preservação do histórico. |
| Médio · defeito | Os nomes acessíveis da marca e do Instagram divergiam do rótulo visível. | Alinhar os nomes com o texto apresentado e manter a informação de nova aba no Instagram. O skip link agora tem destino explicitamente focável. |
| Médio · risco | `npm audit` apontou quatro ocorrências moderadas na cadeia `astro → svgo → css-select → css-what`. O Astro e o SVGO mais recentes consultados ainda usam a cadeia afetada. | Preservar o lockfile. O remédio automático sugerido é um downgrade incompatível do Astro. O site serve HTML estático e não recebe seletores CSS de visitantes. A exposição é principalmente de ferramentas de build. Acompanhar uma atualização oficialmente compatível. |
| Médio · configuração | O CI permitia instalar sem lockfile. O preview do Astro podia iniciar em segundo plano e manter a porta do Playwright ocupada após o teste. | Exigir `npm ci`, usar a versão de `.nvmrc` e cache do npm. O Playwright chama o preview diretamente e usa `--ignore-lock`. Relatório HTML na CI, screenshot e trace em falha. |
| Baixo · defeito | Um caso ativo após outro caso oculto ainda recebia margem de separação. | Aplicar margem apenas entre dois casos visíveis. Validar anúncio da posição, limites e foco com controles nativos. |
| Baixo · configuração | Metadados sociais, canonical, sitemap de lançamento e política de cabeçalhos ainda não estavam preparados. | Configurar metadados sociais, canonical opcional, `robots.txt`, sitemap exclusivo do modo público e headers para hospedagem estática. O build público exige uma origem HTTPS. |
| Baixo · dívida técnica | `global.css` e `editorial.css` carregam regras legadas de composições anteriores e estilos com sobreposição de responsabilidades. `BrandPillars` e `CampaignMedia` estão fora da rota atual. | Preservar o material de campanha e manter as alterações de CSS restritas aos defeitos verificados. Uma limpeza posterior precisa inventariar os estados opcionais e comparar as capturas. |

Nenhum defeito crítico foi confirmado. A estrutura atual não exige um novo framework ou dependências diretas. A inicialização GSAP usa `matchMedia`, reverte os contextos ao trocar a preferência ou o breakpoint, encerra a animação quando o alvo recebe foco e preserva a página no bfcache. `ResizeObserver` mede o header, com fallback de resize. Os observers e listeners dos outros controles acompanham a vida do documento estático. O site não tem navegação cliente que remonte seções. Existe custo potencial de composição em `clip-path`, parallax e traços SVG. A expansão deve medir esse custo antes de adicionar efeitos contínuos.

## Tipos, build e testes

| Verificação | Baseline | Fase 02 |
| --- | --- | --- |
| Astro Check | 0 erros, 0 avisos, 0 sugestões | 0 erros, 0 avisos, 0 sugestões |
| Build Astro | Aprovado | Aprovado nos modos apresentação e público de teste |
| Playwright | 56 aprovados, 3 falhas, 5 ignorados | 65 aprovados, 0 falhas, 5 ignorados |

Os cinco skips são os existentes no perfil mobile para enquadramento e composição desktop, cenários de teclado com a composição desktop, wheel e ponteiro fino. Os testes novos cobrem menu em altura reduzida, proteção de indexação e carrossel com um e três casos sintéticos. O caso zero, o marcador de prévia, a ordem dos capítulos e a ausência de conteúdo inventado continuam na suíte principal. Um build separado com a origem reservada `https://lucand.example` confirmou que a página pública sem casos aprovados omite a seção e os links correspondentes, gera canonical e sitemap e remove a diretiva de prévia.

A reinstalação isolada por `npm ci` instalou 277 pacotes sem modificar o lockfile do checkout. Uma verificação adicional confirmou que a tecla Home interrompe a correção em curso e o navegador chega ao topo. Em Pixel 7 emulado, o toque no indicador da Hero acionou a âncora sem ativar o deslocamento magnético.

## Responsividade e navegadores

A matriz Chromium avaliou largura do documento e do menu, caixas de títulos e alinhamento de `#resultados`. Incluiu o reflow a 320 CSS px, medições de altura reduzida e 640 × 360 como área útil equivalente a 1280 × 720 a 200% de zoom. A suíte também aumenta o texto em cenários específicos e verifica a Hero, os painéis, FAQ, rodapé, controles e ausência de overflow. O rodapé continua fora do conjunto de alvos do Scroll Assist. Os relatórios visuais registram as capturas e a geometria da Hero e da experiência.

| Perfil | Viewports em CSS px |
| --- | --- |
| Mobile | 320 × 568, 360 × 640, 375 × 667, 390 × 844, 414 × 896, 430 × 932 |
| Tablet | 768 × 1024, 820 × 1180, 1024 × 768 |
| Desktop | 1280 × 720, 1366 × 768, 1440 × 900, 1600 × 900, 1920 × 1080, 2560 × 1440, 3440 × 1440, 3840 × 2160 |
| Altura reduzida e reflow | 701 × 400, 1366 × 420, 640 × 360, 390 × 256 |

Além da suíte em Chromium 160 com os perfis Desktop Chrome e Pixel 7 emulado, a checagem de navegação e geometria foi executada em Chrome 158, Edge 159, Firefox 162 e WebKit 27.2, a 390 × 844 e 1440 × 900. A checagem do menu curto também foi executada a 390 × 256. O Firefox precisou de execução fora do sandbox para abrir a aba. O build final alinhou o fragmento ao cabeçalho nos cinco navegadores após as fontes carregarem. Não houve erros JavaScript observados nessas navegações. Safari real, zoom nativo de navegador, tecnologias assistivas e dispositivos físicos continuam pendentes. A validação de touch é por emulação, e os resultados de ponteiro fino vêm da roda e do mouse automatizados.

## Acessibilidade

A revisão verificou landmarks, hierarquia de títulos, imagens decorativas e informativas, nomes acessíveis, foco, skip link, teclado, âncoras, menu mobile, estados da FAQ, carrossel, movimento reduzido e navegação sem JavaScript. A suíte mede o contraste de trechos da Essência e o Lighthouse cobre a página inteira. O teste do Magnetic Button confirma a área ampliada, hitbox estável, deslocamento limitado, retorno e desativação com movimento reduzido. Os links de Instagram usam `noopener noreferrer`. A pontuação do Lighthouse é uma verificação automatizada. A avaliação manual com leitor de tela, controles de voz e zoom real continua necessária para uma declaração de conformidade. [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/).

## Performance e mídia

O build gera 57 derivados de fotografia e reúne aproximadamente 3,9 MB de recursos versionados por hash, contando todos os tamanhos e formatos. A Hero usa WebP responsivo, carregamento imediato e prioridade alta para a camada da atleta. A atleta requer transparência. A fotografia de fundo e a atleta são camadas independentes recortadas pelo palco editorial. As demais fotografias usam AVIF e WebP, `srcset`, `sizes`, dimensões explícitas ou reservas de proporção e carregamento sob demanda. As fontes locais são Barlow Condensed 900 Latin, IBM Plex Mono 400 Latin e Manrope Variable, com `font-display: swap`. A suíte confirmou carregamento e ausência de requisições de fontes a terceiros.

| Original | Dimensões | Bytes |
| --- | --- | ---: |
| AtletaHero.png | 1199 × 1312 | 1.060.276 |
| FundoHero.png | 1774 × 887 | 2.029.180 |
| Girl.png | 1448 × 1086 | 2.092.203 |
| GymPhoto.png | 1672 × 941 | 2.344.834 |
| Man.png | 1086 × 1448 | 2.055.826 |
| campaign.webp | 1672 × 941 | 165.356 |
| training.webp | 568 × 555 | 15.668 |

Os originais tiveram hashes distintos. `campaign.webp` pertence ao componente de campanha preparado, e `training.webp` é um recurso legado. Os PNG originais ficam no repositório para a produção dos derivados. A nitidez em alta resolução depende dos originais entregues e da seleção do `srcset`. A Fase 02 preservou a compressão e a qualidade aprovadas.

O Lighthouse 13.8.0 executou em Chrome headless 158, em loopback, com simulação padrão mobile e preset desktop. A tabela usa uma coleta por perfil do build final. Os arquivos `playwright-report/phase-02-final-lighthouse-*.json` retêm os valores completos. O SEO marcou 66 em ambos os perfis porque a indexação permanece desabilitada pela apresentação.

| Métrica | Mobile | Desktop |
| --- | ---: | ---: |
| Performance / Acessibilidade / Boas práticas / SEO | 97 / 100 / 100 / 66 | 99 / 100 / 100 / 66 |
| LCP | 1.638 ms | 487 ms |
| FCP | 1.563 ms | 442 ms |
| TTFB (resposta inicial) | 4 ms | 5 ms |
| CLS | 0,057 | 0,062 |
| TBT | 160 ms | 27 ms |
| Tempo total na thread principal | 1.540 ms | 442 ms |
| Recursos transferidos | 498.543 B | 401.251 B |
| JavaScript / CSS | 46.768 B / 19.988 B | 46.768 B / 19.988 B |

Também houve três coletas frias por viewport com Chromium e CDP, 75 ms de latência, taxa de download de 200.000 B/s, taxa de upload de 93.750 B/s e CPU desacelerada 4×. O mesmo servidor local sem compressão foi usado antes e depois, com coleta até 1,5 s após as fontes. A mediana de CLS móvel passou de 0,314 para 0,064. No desktop ficou em 0,049. O LCP mediano passou de 2.132 para 1.988 ms no mobile. No desktop, a baseline foi 2.380 ms. O build final mediu 2.712 ms durante verificações concorrentes e 2.376 ms em uma nova rodada isolada, com três amostras entre 2.348 e 2.404 ms. O Lighthouse usa metodologia e compressão distintas.

INP de campo e métricas de usuários reais não estão disponíveis. O TBT é uma métrica de laboratório. A rede local e os ensaios disponíveis também não isolam o custo de composição de cada timeline durante uso prolongado.

## Segurança, lançamento e reprodução

Gitleaks verificou 91 commits alcançáveis a partir do HEAD e não reportou vazamentos. O código da página usa escaping padrão do Astro e texto via `textContent` nos estados interativos. O app não carrega conteúdo de usuários em tempo de execução. O `debug.log` já versionado contém mensagens de GPU e representa ruído operacional. O npm audit precisou de acesso ao registro e retornou os avisos moderados acima. Esse resultado não equivale a uma auditoria de cadeia de suprimentos.

`netlify.toml` define publish em `dist`, `nosniff`, política de referentes, restrição de permissões, proteção contra framing e uma CSP limitada a `base-uri`, `object-src`, `frame-ancestors` e `form-action`. Uma política completa de scripts e estilos exigiria validar hashes dos módulos inline do Astro, estilos do fallback e comportamento do GSAP na hospedagem. A sintaxe TOML foi conferida e os campos foram comparados ao esquema oficial. A aplicação dos headers em respostas reais da Netlify depende de uma validação de hospedagem. Nenhuma publicação ou merge foi realizado. [Netlify Custom Headers](https://docs.netlify.com/manage/routing/headers/).

Em PowerShell, com Node 22.23.4 ou posterior:

```powershell
npm.cmd ci
npx.cmd playwright install chromium
npm.cmd run quality
npm.cmd audit
npm.cmd run preview -- --ignore-lock --host 127.0.0.1 --port 4323
```

Com o preview rodando e o Chrome instalado, execute as medições em outro terminal. Os JSON ficam no diretório ignorado `playwright-report`; crie-o antes de executar os comandos se necessário.

```powershell
npx.cmd --yes lighthouse@13.8.0 http://127.0.0.1:4323/ --chrome-flags="--headless --disable-gpu" --output=json --output-path=./playwright-report/phase-02-lighthouse-mobile.json
npx.cmd --yes lighthouse@13.8.0 http://127.0.0.1:4323/ --chrome-flags="--headless --disable-gpu" --preset=desktop --output=json --output-path=./playwright-report/phase-02-lighthouse-desktop.json
```

Para verificar a preparação pública em uma saída isolada:

```powershell
$env:LUCAND_PUBLIC='true'
$env:LUCAND_SITE_URL='https://lucand.example'
try {
  npm.cmd run build -- --outDir playwright-report/public-build
} finally {
  Remove-Item Env:LUCAND_PUBLIC,Env:LUCAND_SITE_URL
}
```

Arquivos alterados por função:

- Layout e interação em `src/layouts/BaseLayout.astro`, `src/styles/{global,chapter-layout}.css`, `src/scripts/{chapter-layout,reveal}.ts` e nos componentes Header, Footer e ResultCase.
- SEO e hospedagem em `astro.config.mjs`, `src/data/site.ts`, `src/pages/robots.txt.ts`, `src/pages/[feed].xml.ts` e `netlify.toml`.
- Qualidade em `.github/workflows/quality.yml`, `playwright.config.ts` e `tests/e2e/{site,stabilization}.spec.ts`.
- Operação e histórico em `README.md`, `docs/{chapter-layout,motion,results-archive}.md` e nos dois documentos desta fase.

## Pendências para aceite integral

A aprovação remota do workflow alterado, a validação dos headers na hospedagem, a avaliação com leitores de tela e o ensaio em dispositivos físicos dependem de recursos externos ao build local. As quatro ocorrências moderadas da cadeia de build permanecem registradas. O [plano da Fase 03](gsap-phase-03.md) detalha como comparar custos por seção e expandir gradualmente as timelines sem interferir no Scroll Assist.
