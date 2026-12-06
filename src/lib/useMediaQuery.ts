import { useSyncExternalStore } from 'react'

/** Faux côté serveur et pendant l'hydratation, puis la vraie valeur. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', notify)
      return () => list.removeEventListener('change', notify)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

export const MOBILE_QUERY = '(max-width: 799.98px)'
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
