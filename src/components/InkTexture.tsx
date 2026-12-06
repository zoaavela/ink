import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Project } from '@/data/projects'
import { createInkRenderer, type InkRenderer } from '@/lib/ink/renderer'
import { MOBILE_QUERY, REDUCED_MOTION_QUERY } from '@/lib/useMediaQuery'
import InkImage from './InkImage'
import styles from './InkTexture.module.css'

interface Props {
  project: Project
  className?: string
  children?: ReactNode
}

const STILL_SIZES = '(max-width: 799.98px) 100vw, 60vw'

/**
 * Texture d'encre : l'image fixe du projet s'affiche tout de suite, puis le canvas
 * WebGL, initialisé après le premier affichage, apparaît en fondu par-dessus.
 */
export default function InkTexture({ project, className, children }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const projectRef = useRef(project)
  const wakeRef = useRef<() => void>(() => {})
  const [ready, setReady] = useState(false)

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
      const origin = performance.now()
      let renderer: InkRenderer | null = null
      let disposed = false
      let last = origin
      let raf = 0
      let startFrame = 0
      let idleHandle = 0
      const hasIdle = typeof window.requestIdleCallback === 'function'
      let onScreen = true
      let dirty = true
      let revealed = false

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
        if (!revealed) {
          revealed = true
          setReady(true)
        }
        schedule()
      }

      // En mouvement réduit, on ne redessine que sur changement (image fixe).
      const schedule = () => {
        if (raf || !renderer || !onScreen || document.hidden) return
        if (reduced && !dirty && !renderer.animating) return
        raf = requestAnimationFrame(tick)
      }

      // WebGL n'est initialisé qu'après le premier affichage, quand le navigateur est disponible.
      const init = async () => {
        try {
          const created = await createInkRenderer(canvas, projectRef.current)
          if (disposed || !created) {
            created?.dispose()
            return
          }
          renderer = created
          measure()
          schedule()
        } catch {
          // l'image fixe reste affichée
        }
      }
      startFrame = requestAnimationFrame(() => {
        if (hasIdle) {
          idleHandle = window.requestIdleCallback(() => void init(), { timeout: 1500 })
        } else {
          idleHandle = window.setTimeout(() => void init(), 200)
        }
      })

      wakeRef.current = () => {
        renderer?.setTarget(projectRef.current, reduced)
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

      return () => {
        disposed = true
        cancelAnimationFrame(startFrame)
        cancelAnimationFrame(raf)
        if (hasIdle) window.cancelIdleCallback(idleHandle)
        else window.clearTimeout(idleHandle)
        resizeObserver.disconnect()
        intersection.disconnect()
        document.removeEventListener('visibilitychange', onVisibility)
        renderer?.dispose()
        renderer = null
        wakeRef.current = () => {}
        setReady(false)
      }
    }
  }, [])

  useEffect(() => {
    projectRef.current = project
    wakeRef.current()
  }, [project])

  return (
    <div
      ref={frameRef}
      className={[styles.frame, ready ? styles.ready : '', className ?? ''].join(' ').trim()}
    >
      <InkImage project={project} className={styles.still} sizes={STILL_SIZES} />
      <canvas ref={canvasRef} className={styles.canvas} />
      <div className={styles.grain} aria-hidden="true" />
      {children}
    </div>
  )
}
