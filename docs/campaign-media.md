# Creative Redesign — 0.4.0
## Layout
Grid editorial de 12 colunas no desktop, composição assimétrica em treinamento, registro histórico em destaque, capítulos numerados, textura SVG em marfim e rodapé gráfico. Em mobile, uma coluna com tipografia fluida. Não há fotos novas da academia ou serviços inventados.
## Entrega audiovisual
A imagem atual da hero é processada pelo Astro Picture (AVIF, WebP e fallback), com srcset. A seção de resistência reutiliza a campanha conceitual; a imagem do fundador usa o registro existente.
Quando houver vídeos reais/aprovados, copiar para public/media e configurar src/data/media.ts. Exemplo (não habilitar antes de os arquivos existirem):
```ts
export const campaignVideo: CampaignVideo = {
  desktop: { webm: '/media/hero-desktop.webm', mp4: '/media/hero-desktop.mp4' },
  mobile: { webm: '/media/hero-mobile.webm', mp4: '/media/hero-mobile.mp4' },
};
```
Preferir loops curtos, sem áudio, com versão WebM e MP4, compressão testada. Orçamento inicial: 2–4 MB desktop, mobile menor. Autoplay apenas em desktop com ponteiro preciso, sem data saver ou reduced motion, com pausa manual e fora da viewport. Mobile inicia por clique. Se falhar, poster permanece disponível. Configuração vazia não renderiza vídeo nem busca arquivos.
## Aceitação
Rodar npm run quality, revisar capturas e layouts de 320 a 2560 px, verificar Lighthouse e dispositivos reais. Testes de vídeo real/autoplay e compatibilidade de codecs dependem dos arquivos definitivos; os atuais verificam fallback sem vídeo. Verificar novamente as autorizações e dados comerciais antes de publicar. Não há deploy nesta versão.
