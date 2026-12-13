/** Presentation-stage content. Publish additional facts only after founder approval. */
export const founder = {
  firstName: 'Lucas',
  lastName: 'André',
  role: 'Personal trainer · Maratonista',
  // Leave unset until Lucas approves the biography.
  biography: null as string | null,
  // Optional approved local portrait: assets/founder/portrait.webp
} as const;
