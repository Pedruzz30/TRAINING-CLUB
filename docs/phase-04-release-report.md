# LUCAND · RC.1 e homologação

## Estado e changelog

A branch `feat/phase-04-release-candidate` parte do checkpoint local `b5107e5` da Fase 03. O checkpoint `9c1dc96` da Fase 02 permanece no histórico. As referências consultadas no remoto ainda apontavam `main` para `f9403f0` e `feat/academy-experience` para `0291c11`. A RC.1 usa uma identificação documental, com `package.json` em 0.5.0 e sem tag de lançamento.

- Preservação versionada da implementação da Fase 03 e preparação da branch de homologação.
- Reprodução do build e dos testes no Windows. Comparação visual e revisão de conteúdo, segurança e hospedagem.
- Correção de visibilidade do FAQ no WebKit em `src/components/sections/FAQ.astro` e documentação de release em `docs/phase-04-release-report.md` e `docs/founder-presentation-checklist.md`.

## Revisão editorial e funcional

FOCO e Closing Edition foram verificados com as referências estáticas e capturas das máscaras em execução. A cobertura existente verifica enquadramento, logo de contorno, CTAs, sequência narrativa, capítulos, links profundos e foco. Evolução Real e Disciplina preservam as fotografias conceituais, legendas, numeração e o gráfico ilustrativo. Evolution Archive segue vazio na página real. Os testes usam casos sintéticos para validar estados com um ou vários casos, navegação manual, troca rápida e anúncio da posição. A exclusão da seção em build público vazio foi verificada na Fase 02; a RC usa o modo de apresentação. Origem mantém espaço reservado e biografia pendente. Manifesto e FAQ descrevem a proposta conceitual. O destino configurado é `https://www.instagram.com/lucas.andre.personal/`; sua aprovação cabe ao fundador.

A suíte cobre rolagem nos dois sentidos, interrupção por teclado, redução de movimento, interação magnética com hitbox estável, FAQ nativo, navegação sem JavaScript e mudanças de viewport. O movimento da Hero e do rodapé foi exercitado nos três motores. Touchpad e toque físicos, Safari real, leitores de tela, zoom nativo, restauração via bfcache em aparelhos físicos e contraste quadro a quadro aguardam avaliação manual. O [checklist do fundador](founder-presentation-checklist.md) contém o roteiro.

## Segurança e hospedagem

O npm audit retornou quatro ocorrências moderadas na cadeia `astro@7.5.1 → svgo@4.1.0 → css-select@6.0.0 → css-what@7.0.0`. Astro é direto. SVGO, css-select e css-what são transitivos. As quatro entradas são um componente com três advisories e a propagação do risco a três dependentes.

| Advisory em css-what | Efeito e localização da exposição | Correção publicada |
| --- | --- | --- |
| [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4) | Integridade de CSS em consumidores que processam seletores não confiáveis | 8.1.0 |
| [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942) | Esgotamento da pilha durante a análise de seletores aninhados | 8.1.0 |
| [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff) | Esgotamento da pilha durante a serialização | 8.1.0 |

O SVGO atual ainda declara css-what 7.x. O recurso publicado é estático e não processa seletores recebidos de visitantes. O risco residual incide sobre desenvolvimento e CI ao compilar entradas não confiáveis. A correção sugerida pelo npm rebaixa Astro para uma major anterior. O lockfile foi preservado até que a cadeia oficial tenha versões compatíveis.

A configuração Netlify define proteção de framing, `nosniff`, política de referência e restrições de câmera, microfone e geolocalização. A CSP cobre `base-uri`, `object-src`, `frame-ancestors` e `form-action`. Uma política de scripts e estilos mais restritiva depende de validar módulos inline do Astro e estilos de movimento. Inspecionar HTTPS, cache do HTML e de assets com hash e os headers nas respostas reais após disponibilizar uma hospedagem autorizada. [Netlify Custom Headers](https://docs.netlify.com/manage/routing/headers/).

## Publicação e rollback

1. Solicitar autorização separada para apresentar e para publicar. Enviar a branch somente quando autorizado, aguardar o job Quality e arquivar o resultado com o SHA do candidato.
2. No contexto aprovado da Netlify, usar a branch e o SHA acordados, build `npm run build` e diretório `dist`. Manter `LUCAND_PUBLIC` ausente e definir `LUCAND_SITE_URL` apenas para uma origem HTTPS confirmada. Em uma apresentação privada, usar proteção de acesso da hospedagem e testar com uma sessão anônima. `noindex,nofollow` orienta crawlers e a URL ainda pode ser acessada por quem a conhece.
3. Verificar `curl.exe -I https://<host>/`, `curl.exe -I https://<host>/_astro/<arquivo-com-hash>` e inspecionar o HTML servido para confirmar a meta robots. Exercitar navegação, HTTPS, Instagram e FAQ no endereço autorizado. O CI remoto desta branch e os headers servidos permanecem pendentes.
4. Em caso de falha, republicar o último deploy estável e autorizado pelo painel da hospedagem. Registrar seus identificadores e repetir os testes HTTP e a checagem de `noindex`. Para reproduzir a versão anterior em Git, compilar o SHA correspondente em checkout separado. [Gerenciamento de deploys Netlify](https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/).

## Parecer de prontidão

O aceite técnico local, a homologação conceitual com Lucas André e a aprovação oficial de publicação são etapas distintas. As decisões de conteúdo, a homologação manual e a verificação de infraestrutura permanecem externas. O relatório de execução abaixo registra as evidências do candidato local.

## Evidência de execução

| Achado | Gravidade | Tratamento |
| --- | --- | --- |
| FAQ com atributo aberto e resposta invisível em WebKit | Alta | A suíte inicial reproduziu a falha. A abertura e o fechamento voltaram à geometria nativa de `details`. O indicador mantém seu feedback e a resposta recebe apenas uma translação curta na entrada. A mesma asserção de visibilidade foi mantida. |
| Comparação inicial da Hero mobile sem a atleta renderizada na captura de referência recém-gerada | Baixa, captura | A imagem apareceu no candidato. A comparação repetida com a captura armazenada da Fase 03 coincidiu no limiar adotado. Nenhum asset ou referência original foi alterado. |
| Cadeia de otimização de SVG | Moderada, residual | Quatro entradas analisadas. Atualização compatível ainda pendente. |

Ambiente Windows, Node 24.13.1, npm 11.8.0, Astro 7.5.1, GSAP 3.15.1, Playwright 1.66.0. SHA-256 do lockfile `95144655dc33d4fae2744dd7236bec7494e8069eb0c3828a0e762388ecb780b6`. Para reproduzir, execute `npm ci`, instale Chromium, Firefox e WebKit pelo Playwright e rode `npm run quality` com `PLAYWRIGHT_CROSS_BROWSER=true`. No PowerShell use `npm.cmd` e `npx.cmd`.

Chromium avaliou 320×568, 360×640, 375×667, 390×844, 414×896, 430×932, 768×1024, 820×1180, 1024×768, 1280×720, 1366×768, 1440×900, 1600×900, 1920×1080, 2560×1440, 3440×1440, 3840×2160, 701×400, 1366×420, 640×360, 390×256 e 1024×500. Nos 22 casos, o probe encontrou zero overflow, alinhamento de `#resultados` e alturas equivalentes à referência. As 16 capturas em 390×844 e 1440×900 ficaram dentro de dez níveis RGB em todos os pixels em relação à Fase 03. Evidências locais em `playwright-report/phase-04-visual/` e `playwright-report/phase-04-final-visual.log`. Chrome e Edge instalados também foram exercitados com menu, FAQ e retorno pelo rodapé.

O HTML estático contém `noindex,nofollow`, title, descrição, favicon e metadados sociais. A origem de produção continua indefinida. O candidato omite canonical definitivo e sitemap. A verificação de contraste, semântica e interações combina Lighthouse e Playwright. A conformidade integral com [WCAG 2.2](https://www.w3.org/TR/WCAG22/) exige a revisão manual prevista no checklist.

`npm ci` isolado instalou 277 pacotes. O Gitleaks varreu 93 commits alcançáveis até o checkpoint e não reportou vazamentos. Mantivemos os originais de fotografia, materiais históricos e componentes de audiovisual reservados. O workflow atual usa a linha Node 22 via `.nvmrc`, cache npm, `npm ci`, Astro Check, build e Playwright. O relatório HTML, screenshots e traces de falha são coletados pelo workflow. A revisão de avisos efetivos das actions depende da primeira execução remota da RC.

As referências `actions/*@v4` merecem checagem nessa execução. O GitHub removeu o runtime Node 20 dos runners. O runtime interno das actions é separado do Node 22 instalado pelo workflow para compilar o projeto. As referências foram preservadas até a verificação remota. [Changelog do GitHub Actions](https://github.blog/changelog/2026-09-23-node-20-is-no-longer-available-in-github-actions/).

| Critério | Classificação | Evidência |
| --- | --- | --- |
| Tipos e build | Aprovado | Astro Check com zero erros, warnings e sugestões. Build local com cache em 1,04 s. |
| Suíte e skips | Aprovado | 81 aprovados, 0 falhas e 5 skips preexistentes de cenários exclusivos do desktop no perfil mobile. |
| Erros JS e experiência | Aprovado localmente | Navegação automatizada, máscara, retorno, teclado, carrossel e cancelamento do Scroll Assist passaram. A revisão visual preservou identidade, responsividade e rodapé. |
| Segurança e conteúdo | Análise aprovada, com risco residual | Quatro entradas moderadas documentadas. O build mantém texto conceitual, reserva do fundador e Archive vazio. |
| Acessibilidade manual e infraestrutura | Pendente de validação externa | Testes com leitores de tela e aparelhos físicos, GitHub Actions, headers reais, aceite editorial e autorização de publicação. |

O build contém 70 arquivos e 3.978.479 B em disco. O bundle JS tem 126.838 B, o CSS 93.595 B, os derivados fotográficos 3.578.046 B e as fontes 139.152 B, antes de compressão HTTP. O ZIP local `playwright-report/LUCAND-RC.1.zip` foi validado com teste de integridade, meta robots presente e sitemap ausente. SHA-256 `02ef23db115ffb04938e00ef30ec6ba0c871cf193aa044254bbf92ef976960d1`.

A instalação isolada foi usada para reconstruir a RC sem cache de imagens. O build levou 13,16 s, e a comparação SHA-256 de todos os 70 arquivos coincidiu com o build usado na suíte. Isso aprova a reprodução local. A homologação da apresentação e o lançamento oficial continuam dependentes de decisões externas.

## Performance do candidato

Lighthouse 13.8.0 em Chrome headless 158, loopback e preview do Astro. Três execuções mobile e três desktop do build corrigido. JSONs em `playwright-report/phase-04-final-{mobile,desktop}-*.json`.

| Métrica | Fase 03 mobile / desktop | RC.1 mobile / desktop, mediana |
| --- | --- | --- |
| Performance | 100 / 99 | 98 / 99 |
| Acessibilidade / boas práticas | 100 nos dois perfis | 100 nos dois perfis |
| LCP | 1.141 / 438 ms | 1.520 / 434 ms |
| FCP | 916 / 258 ms | 1.445 / 254 ms |
| CLS | 0,056 / 0,062 | 0,056 / 0,062 |
| TBT | 20 / 0 ms | 110 / 0 ms |
| Speed Index | — | 1.467 / 322 ms |
| Trabalho da thread principal | 1.523 / 373 ms | 1.307 / 344 ms |

As amostras mobile pontuaram 98, 98 e 100. A mediana ficou dois pontos abaixo da coleta única da Fase 03, com LCP e TBT mais altos, CLS estável e uma amostra próxima à referência. A pontuação desktop permaneceu 99. O JS transferiu 48.709 B em ambos os perfis e o CSS 20.639 B. Fotografias transferiram 360.137 B no mobile e 262.845 B no desktop. Fontes transferiram 62.108 B nos dois. O desempenho de laboratório atende às metas da RC. A fluidez foi verificada funcionalmente em rolagem automatizada. O perfil sustentado de frames em hardware móvel e o INP de campo continuam pendentes.
