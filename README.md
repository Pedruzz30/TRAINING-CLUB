# LUCAND Training Club

Prévia institucional Athletic Heritage. Não é oferta comercial.

## Executar (Node.js 22.23.4 ou posterior)

```powershell
npm.cmd ci
npm.cmd run dev -- --host 0.0.0.0
```

Abra o endereço do terminal. Para celular na mesma rede, use IP do computador e porta. Em Linux/macOS use npm.

## Validar

```powershell
npx.cmd playwright install chromium
npm.cmd run quality
```

Astro Check, build e Playwright. Para visualizar o build: `npm.cmd run preview -- --host 0.0.0.0`.

## Arquitetura

- src/pages: composição
- src/layouts: estrutura e metadados
- src/components: layout e seções
- src/data: dados institucionais e modo prévia
- src/styles: tokens e CSS
- src/scripts: interações TypeScript
- assets: imagens WebP importadas pelos componentes
- tests/e2e: regressões
- .github/workflows: CI (se disponível)

O projeto usa Astro 7, TypeScript, GSAP/ScrollTrigger, fontes locais via Fontsource e design tokens Athletic Heritage. O lockfile é versionado e a CI instala com `npm ci`. Os arquivos preparados para hospedagem estática ficam em `dist/`.

## Apresentação e lançamento

O build padrão mantém `noindex,nofollow`. O `robots.txt` permite que o crawler leia essa diretiva e não anuncia sitemap. Após aprovação editorial e de publicação, configure `LUCAND_SITE_URL` com a origem HTTPS definitiva e `LUCAND_PUBLIC=true` apenas no contexto de produção. O build exige uma origem quando o modo público é ativado. Ele então emite canonical, metadados sociais com URLs absolutas e sitemap. Confirme as autorizações de imagens e os dados reais da instituição antes dessa transição.

Veja o [relatório da Fase 02](docs/phase-02-audit.md), o [plano de movimento](docs/gsap-phase-03.md) e o [relatório de implementação da Fase 03](docs/phase-03-motion-report.md).

## Desenvolvimento e testes simultâneos

- Astro dev: 4321 por padrão.
- Playwright: preview isolado em 4322 (não reutiliza outro servidor).
- `npm.cmd run quality` verifica tipos, build e testes de navegador.

## Movimento e tipografia

Barlow Condensed 900, Manrope Variable e IBM Plex Mono 400 são empacotadas localmente pelo Astro. GSAP/ScrollTrigger controla a entrada da hero, revelações progressivas e parallax apenas em telas maiores com ponteiro preciso. A preferência por movimento reduzido desativa os efeitos; conteúdo permanece disponível sem JavaScript. O menu possui transições CSS e mantém suporte ao teclado.

Redesign editorial 0.4.0 implementado: hero, essência, filosofia, fundador, contato, FAQ e rodapé. Consulte `docs/motion.md` e `docs/campaign-media.md`. As imagens atuais são reutilizadas; vídeos do Flow e deploy ainda pendentes. Validar visualmente e confirmar todos os testes antes de mesclar.

## Produção audiovisual — V0.5 (pré-produção)

O storyboard e os prompts de geração estão em [docs/flow-production.md](docs/flow-production.md). Começar pela Hero desktop e validar antes de gerar outras cenas. O script `node scripts/prepare-media.mjs desktop|mobile <master.mp4>` usa FFmpeg/ffprobe no PATH para gerar os dois formatos de entrega. A Hero atual usa imagens estáticas. A integração de vídeo depende da entrega e aprovação da mídia.
