export type Rgb = readonly [number, number, number]

export interface Duo {
  light: Rgb
  mid: Rgb
  deep: Rgb
}

export const DUOS = {
  bordeaux: { light: [0.72, 0.81, 0.88], mid: [0.47, 0.17, 0.24], deep: [0.17, 0.03, 0.07] },
  turquoise: { light: [0.63, 0.8, 0.8], mid: [0.13, 0.2, 0.22], deep: [0.02, 0.03, 0.04] },
  rouge: { light: [0.91, 0.88, 0.82], mid: [0.78, 0.09, 0.17], deep: [0.2, 0.02, 0.04] },
  rose: { light: [0.86, 0.75, 0.79], mid: [0.6, 0.26, 0.39], deep: [0.24, 0.06, 0.14] },
  /* Noir et blanc, réservé à la texture du jeu. */
  mono: { light: [0.93, 0.93, 0.93], mid: [0.42, 0.42, 0.42], deep: [0.03, 0.03, 0.03] },
} as const satisfies Record<string, Duo>

export type DuoName = keyof typeof DUOS

/** Les six motifs du shader, dans l'ordre de leur numéro de mode. */
export const MODES = ['taches', 'marbrures', 'pelage', 'spirale', 'fleur', 'cellules'] as const
export type ModeIndex = 0 | 1 | 2 | 3 | 4 | 5

export interface InkSpec {
  seed: number
  mode: ModeIndex
  duo: DuoName
}

/** Ce dont une texture a besoin : un projet, ou la texture du jeu. */
export interface Texture extends InkSpec {
  slug: string
}

export function cssRgb([r, g, b]: Rgb): string {
  return `rgb(${Math.round(r * 255)} ${Math.round(g * 255)} ${Math.round(b * 255)})`
}
