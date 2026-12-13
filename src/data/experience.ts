import type { ImageMetadata } from 'astro';

type Kind = 'environment' | 'strength' | 'performance';
// Optional local media: adding an approved file activates the corresponding
// panel at build time, without external requests or a code change.
const photos = import.meta.glob<ImageMetadata>('../../assets/experience/*.webp', {
  eager: true,
  import: 'default',
});
const alt: Record<Kind, string> = {
  environment: 'Imagem conceitual de um ambiente de musculação com pesos e equipamentos.',
  strength: 'Imagem conceitual de um atleta realizando uma rosca com halter.',
  performance: 'Imagem conceitual de uma atleta treinando com kettlebell.',
};
function media(kind: Kind): { photo?: ImageMetadata; alt: string } {
  const photo = photos[`../../assets/experience/${kind}.webp`];
  return photo ? { photo, alt: alt[kind] } : { alt: alt[kind] };
}
export const experienceMedia = {
  environment: media('environment'),
  strength: media('strength'),
  performance: media('performance'),
};
