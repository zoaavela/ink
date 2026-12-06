let hydrated = false

/** Vrai une fois le premier rendu client terminé (évite les écarts avec le pré-rendu). */
export const isHydrated = (): boolean => hydrated
export const markHydrated = (): void => {
  hydrated = true
}
