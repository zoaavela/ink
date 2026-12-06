import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createInkRenderer, type InkRenderer } from '@/lib/ink/renderer'
import { DUOS, cssRgb, type InkSpec } from '@/lib/ink/palettes'
import { MOBILE_QUERY, REDUCED_MOTION_QUERY } from '@/lib/useMediaQuery'
import styles from './InkTexture.module.css'

interface Props {
  ink: InkSpec
  className?: string
  children?: ReactNode
}

export default function InkTexture({ ink, className, children }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rendererRef = useRef<InkRenderer | null>(null)
  const inkRef = useRef(ink)
  const wakeRef = useRef<() => void>(() => {})
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    // Sous 800 px, l'interface affiche des images fixes : aucun contexte WebGL.
    const phone = window.matchMedia(MOBILE_QUERY)
    let stop: (() => void) | undefined = phone.matches ? undefined : start()
    const onChange = () => {
      stop?.()
      stop = phone.matches ? undefined : start()
    }
    phone.addEventListener('change', onChange)
    return () => {
      phone.removeEventListener('change', onChange)
      stop?.()
    }

    function start(): (() => void) | undefined {
      const frameEl = frameRef.current
      const canvas = canvasRef.current
      if (!frameEl || !canvas) return

      const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches
      let renderer = createInkRenderer(canvas, inkRef.current)
      rendererRef.current = renderer
      if (!renderer) {
        setFallback(true)
        return
      }
      setFallback(false)

      const origin = performance.now()
      let last = origin
      let raf = 0
      let onScreen = true
      let dirty = true

      const measure = () => {
        renderer?.resize(frameEl.clientWidth, frameEl.clientHeight)
        dirty = true
      }

      const tick = (now: number) => {
        raf = 0
        if (!renderer) return
        const dt = Math.min(0.1, (now - last) / 1000)
        last = now
        renderer.frame(reduced ? 0 : (now - origin) / 1000, dt)
        dirty = false
        schedule()
      }

      // En mouvement réduit, on ne redessine que sur changement (image fixe).
      const schedule = () => {
        if (raf || !renderer || !onScreen || document.hidden) return
        if (reduced && !dirty && !renderer.animating) return
        raf = requestAnimationFrame(tick)
      }

      wakeRef.current = () => {
        if (reduced) rendererRef.current?.setTarget(inkRef.current, true)
        else rendererRef.current?.setTarget(inkRef.current, false)
        dirty = true
        last = performance.now()
        schedule()
      }

      const resizeObserver = new ResizeObserver(() => {
        measure()
        schedule()
      })
      resizeObserver.observe(frameEl)

      const intersection = new IntersectionObserver((entries) => {
        onScreen = entries.some((e) => e.isIntersecting)
        last = performance.now()
        schedule()
      })
      intersection.observe(frameEl)

      const onVisibility = () => {
        last = performance.now()
        schedule()
      }
      document.addEventListener('visibilitychange', onVisibility)

      // Contexte perdu : on arrête la boucle (preventDefault permet la restauration).
      const onLost = (event: Event) => {
        event.preventDefault()
        cancelAnimationFrame(raf)
        raf = 0
        renderer = null
      }
      const onRestored = () => {
        renderer = createInkRenderer(canvas, inkRef.current)
        rendererRef.current = renderer
        if (renderer) {
          setFallback(false)
          measure()
          schedule()
        } else setFallback(true)
      }
      canvas.addEventListener('webglcontextlost', onLost)
      canvas.addEventListener('webglcontextrestored', onRestored)

      measure()
      schedule()

      return () => {
        cancelAnimationFrame(raf)
        resizeObserver.disconnect()
        intersection.disconnect()
        document.removeEventListener('visibilitychange', onVisibility)
        canvas.removeEventListener('webglcontextlost', onLost)
        canvas.removeEventListener('webglcontextrestored', onRestored)
        renderer?.dispose()
        rendererRef.current = null
        wakeRef.current = () => {}
      }
    }
  }, [])

  useEffect(() => {
    inkRef.current = ink
    wakeRef.current()
  }, [ink.seed, ink.mode, ink.duo]) // eslint-disable-line react-hooks/exhaustive-deps

  const light = cssRgb(DUOS[ink.duo].light)
  return (
    <div
      ref={frameRef}
      className={[styles.frame, className ?? ''].join(' ').trim()}
      style={{ backgroundColor: light }}
    >
      <canvas ref={canvasRef} className={styles.canvas} hidden={fallback} />
      <div className={styles.grain} aria-hidden="true" />
      {children}
    </div>
  )
}
