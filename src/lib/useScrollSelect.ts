import { useEffect, useRef, type RefObject } from 'react'

/**
 * Sur téléphone, le défilement remplace le survol : l'élément `[data-index]`
 * dont le centre est le plus proche du milieu de l'écran devient le courant.
 */
export function useScrollSelect(
  enabled: boolean,
  container: RefObject<HTMLElement | null>,
  onChange: (index: number) => void,
): void {
  const callback = useRef(onChange)
  useEffect(() => {
    callback.current = onChange
  })

  useEffect(() => {
    if (!enabled) return
    let raf = 0

    const compute = () => {
      raf = 0
      const root = container.current
      if (!root) return
      const middle = window.innerHeight / 2
      let best = -1
      let bestDistance = Infinity
      root.querySelectorAll<HTMLElement>('[data-index]').forEach((node) => {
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
