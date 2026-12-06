import { useEffect, useRef, type RefObject } from 'react'

/**
 * Sur téléphone, le défilement remplace le survol : l'élément `[data-index]`
 * dont le centre est le plus proche de la ligne de référence devient le courant.
 * En haut de page c'est le premier, en bas de page le dernier, pour que chacun
 * reste atteignable même si la liste ne peut pas défiler jusqu'à la ligne.
 */
export function useScrollSelect(
  enabled: boolean,
  container: RefObject<HTMLElement | null>,
  onChange: (index: number) => void,
  reference: () => number,
): void {
  const callback = useRef(onChange)
  const referenceRef = useRef(reference)
  useEffect(() => {
    callback.current = onChange
    referenceRef.current = reference
  })

  useEffect(() => {
    if (!enabled) return
    let raf = 0

    const compute = () => {
      raf = 0
      const root = container.current
      if (!root) return
      const middle = referenceRef.current()
      const nodes = root.querySelectorAll<HTMLElement>('[data-index]')
      const page = document.documentElement
      if (window.scrollY <= 1) {
        callback.current(0)
        return
      }
      if (window.scrollY >= page.scrollHeight - window.innerHeight - 1) {
        callback.current(nodes.length - 1)
        return
      }
      let best = -1
      let bestDistance = Infinity
      nodes.forEach((node) => {
        const box = node.getBoundingClientRect()
        const distance = Math.abs(box.top + box.height / 2 - middle)
        if (distance < bestDistance) {
          bestDistance = distance
          best = Number(node.dataset.index)
        }
      })
      if (best >= 0) callback.current(best)
    }

    const request = () => {
      if (!raf) raf = requestAnimationFrame(compute)
    }

    request()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [enabled, container])
}
