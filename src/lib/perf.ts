/** Repère de mesure (performance.mark), posé une seule fois par nom. */
export function mark(name: string): void {
  if (typeof performance === 'undefined' || performance.getEntriesByName(name).length) return
  performance.mark(name)
}
