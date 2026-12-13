import type { ImageMetadata } from 'astro';
import gymPhoto from '../../assets/GymPhoto.png';
import strengthPhoto from '../../assets/Man.png';
import performancePhoto from '../../assets/Girl.png';

type Kind = 'environment' | 'strength' | 'performance';
// Committed PNG campaign masters are the default. Optional optimized local
// replacements take precedence, without changing the component or layout.
const photos = import.meta.glob<ImageMetadata>('../../assets/experience/*.webp', {
  eager: true,
  import: 'default',
});
const alt: Record<Kind, string> = {
  environment: 'Imagem conceitual de um ambiente de musculação com pesos e equipamentos.',
  strength: 'Imagem conceitual de um atleta realizando uma rosca com halter.',
  performance: 'Imagem conceitual de uma atleta treinando com kettlebell.',
};
const defaults: Record<Kind, ImageMetadata> = {
  environment: gymPhoto,
  strength: strengthPhoto,
  performance: performancePhoto,
};
function media(kind: Kind): { photo: ImageMetadata; alt: string } {
  const photo = photos[`../../assets/experience/${kind}.webp`] ?? defaults[kind];
  return { photo, alt: alt[kind] };
}
export const experienceMedia = {
  environment: media('environment'),
  strength: media('strength'),
  performance: media('performance'),
};
