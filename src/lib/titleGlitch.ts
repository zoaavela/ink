/** Caractères proches utilisés pour brouiller une lettre du prénom. */
const LOOKALIKES: Record<string, string[]> = {
  e: ['3'],
  n: ['ñ', '7'],
  z: ['2'],
  o: ['0', '4'],
  a: ['4'],
  i: ['1'],
  l: ['1'],
  s: ['5'],
  t: ['7'],
}

export const STEP_MS = 100
export const MIN_DELAY_MS = 3000
export const MAX_DELAY_MS = 6000

/**
 * Remplace 1 à 3 lettres de `name` dans `title` par des caractères proches. Le reste du
 * titre ne change pas. Renvoie null si `name` n'apparaît pas ou n'a aucune lettre à brouiller.
 */
export function glitchTitle(title: string, name: string, random: () => number): string | null {
  const start = title.indexOf(name)
  if (start < 0) return null
  const positions: number[] = []
  for (let i = 0; i < name.length; i++) {
    if (LOOKALIKES[name.charAt(i).toLowerCase()]) positions.push(start + i)
  }
  if (positions.length === 0) return null

  const count = Math.min(positions.length, 1 + Math.floor(random() * 3))
  const chars = [...title]
  const pool = [...positions]
  for (let n = 0; n < count; n++) {
    const pick = pool.splice(Math.floor(random() * pool.length), 1)[0]
    if (pick === undefined) break
    const options = LOOKALIKES[(chars[pick] ?? '').toLowerCase()]
    if (options) chars[pick] = options[Math.floor(random() * options.length)] ?? chars[pick] ?? ''
  }
  return chars.join('')
}
