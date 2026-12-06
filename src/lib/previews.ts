import { createContext } from 'react'

/** Aperçus flous de 24 px (data URI) par projet, intégrés au HTML pré-rendu. */
export type Previews = Record<string, string>

export const PreviewsContext = createContext<Previews>({})

/** Lit les aperçus déposés dans la page par le pré-rendu (vide en développement). */
export function readPreviews(): Previews {
  const text = document.getElementById('ink-previews')?.textContent
  if (!text) return {}
  try {
    return JSON.parse(text) as Previews
  } catch {
    return {}
  }
}
