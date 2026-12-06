/*
 * Informations du propriétaire. Les valeurs entre crochets sont à remplacer.
 * Un champ resté entre crochets n'est jamais présenté comme un lien actif.
 */
export const site = {
  name: 'Prénom Nom',
  title: 'Portfolio, développement, data et DevOps',
  description:
    "Portfolio d'un étudiant en école d'ingénieur : projets en développement, data et DevOps.",
  email: '[adresse mail]',
  linkedin: '[adresse du profil LinkedIn]',
  github: 'https://github.com/zoaavela',
  cv: '/cv.pdf',
} as const

export const isFilled = (value: string): boolean => !value.startsWith('[')
