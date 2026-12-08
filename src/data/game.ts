import type { Texture } from '@/lib/ink/palettes'

/** Adresse de la page du jeu. Absente du sitemap, en noindex. */
export const GAME_PATH = '/jeu'

/** Texture réservée à l'entrée du jeu : la spirale en noir et blanc, utilisée nulle part ailleurs. */
export const gameTexture: Texture = { slug: 'jeu', seed: 31.7, mode: 3, duo: 'mono' }

/** Textes qui se succèdent à la place du titre, et texte fixe en mouvement réduit. */
export const GLITCH_WORDS = ['j3u', '▓▓▓', '?????'] as const
export const GLITCH_STILL = '???'
export const GAME_YEAR = '????'
