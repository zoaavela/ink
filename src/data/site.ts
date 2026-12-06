/*
 * Informations du propriétaire. Les valeurs entre crochets sont à remplacer.
 * Un champ resté entre crochets n'est jamais présenté comme un lien actif.
 */
export const site = {
  name: 'Enzo',
  title: 'Portfolio, développement, data et DevOps',
  description:
    "Portfolio d'un étudiant en école d'ingénieur : projets en développement, data et DevOps.",
  email: '[adresse mail]',
  linkedin: 'https://www.linkedin.com/in/abdienzo/',
  github: 'https://github.com/zoaavela',
  cv: '/cv.pdf',
  /* Mentions légales : seules les informations que seul le propriétaire connaît restent à fournir. */
  legal: {
    surname: '[nom de famille]',
    address: '[adresse ou mention de domiciliation]',
    host: "[nom, adresse et téléphone de l'hébergeur]",
  },
} as const

export const isFilled = (value: string): boolean => !value.startsWith('[')
