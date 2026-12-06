/** Projet courant transmis à l'accueil au retour d'une page projet. */
export interface HomeState {
  current: string
}

export function readHomeState(state: unknown): string | null {
  if (typeof state === 'object' && state !== null && 'current' in state) {
    const { current } = state as { current: unknown }
    return typeof current === 'string' ? current : null
  }
  return null
}
