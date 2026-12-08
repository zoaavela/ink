import { useEffect, useRef, useState, type ReactNode } from 'react'
import { gameTexture } from '@/data/game'
import type { Texture } from '@/lib/ink/palettes'
import { useSecretClicks } from '@/lib/useSecretClicks'
import { createInkRenderer, type InkRenderer } from '@/lib/ink/renderer'
import { MOBILE_QUERY, REDUCED_MOTION_QUERY } from '@/lib/useMediaQuery'
import { mark } from '@/lib/perf'
import noiseUrl from '@/assets/ink-noise.bin?url'
import InkImage from './InkImage'
import styles from './InkTexture.module.css'

interface Props {
  project: Texture
  /** Cinq clics rapides mènent au jeu. */
  secret?: boolean
  className?: string
  children?: ReactNode
}

/** Le rendu est plafonné à 30 images par seconde. */
const FRAME_MS = 1000 / 30
/**
 * Sous ce débit mesuré pendant les deux premières secondes, on garde l'image fixe.
 * Le seuil est un peu sous le plafond de 30 pour tolérer la gigue de rafraîchissement.
 */
const MIN_FPS = 25
const MEASURE_MS = 2000

/** Texture de bruit lue par le shader, téléchargée une seule fois, hors du chemin du texte. */
let noiseLoad: Promise<Uint8Array> | null = null
function loadNoise(): Promise<Uint8Array> {
  noiseLoad ??= fetch(noiseUrl, { priority: 'low' } as RequestInit)
    .then((response) => {
      if (!response.ok) throw new Error('bruit indisponible')
      return response.arrayBuffer()
    })
    .then((buffer) => new Uint8Array(buffer))
  noiseLoad.catch(() => {
    noiseLoad = null
  })
  return noiseLoad
}
// Dès le chargement du script sur ordinateur : le téléchargement avance pendant l'hydratation.
if (typeof window !== 'undefined' && !window.matchMedia(MOBILE_QUERY).matches) {
  loadNoise().catch(() => {})
}

/** Identique à `imagesizes` du préchargement (scripts/postbuild.mjs) pour réutiliser la même image. */
const STILL_SIZES = '(max-width: 799.98px) calc(100vw - 32px), 60vw'

/**
 * Texture d'encre : l'image fixe du projet s'affiche tout de suite, puis le canvas
 * WebGL, initialisé après le premier affichage, apparaît en fondu par-dessus.
 */
export default function InkTexture({ project: base, secret = false, className, children }: Props) {
  const clicks = useSecretClicks()
  const project = secret && clicks.special ? gameTexture : base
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
      let lastDraw = 0
      let raf = 0
      let startFrame = 0
      let idleHandle = 0
      const hasIdle = typeof window.requestIdleCallback === 'function'
      let onScreen = true
      let dirty = true
      let revealed = false
      let stopped = false
      let measureFrom = 0
      let frames = 0
      let measured = reduced

      const measure = () => {
        renderer?.resize(frameEl.clientWidth, frameEl.clientHeight)
        dirty = true
      }

      // Abandon définitif : l'image fixe reste affichée, la boucle s'arrête.
      const giveUp = () => {
        stopped = true
        cancelAnimationFrame(raf)
        raf = 0
        renderer?.dispose()
        renderer = null
        setReady(false)
      }

      const tick = (now: number) => {
        raf = 0
        if (!renderer) return
        // 30 images par seconde au plus : une image du navigateur sur deux.
        if (!reduced && now - lastDraw < FRAME_MS - 3) {
          schedule()
          return
        }
        lastDraw = now
        const dt = Math.min(0.1, (now - last) / 1000)
        last = now
        renderer.frame(reduced ? 0 : (now - origin) / 1000, dt)
        dirty = false
        if (!revealed) {
          revealed = true
          mark('ink:first-draw')
          // Deux images plus tard, la première image dessinée est à l'écran.
          requestAnimationFrame(() => requestAnimationFrame(() => mark('ink:first-frame')))
          setReady(true)
        }
        if (!measured) {
          if (!measureFrom) {
            measureFrom = now
            frames = 0
          }
          frames++
          const elapsed = now - measureFrom
          if (elapsed >= MEASURE_MS) {
            measured = true
            if ((frames * 1000) / elapsed < MIN_FPS) {
              giveUp()
              return
            }
          }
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
        mark('ink:gl-init-start')
        try {
          const noise = await loadNoise()
          mark('ink:noise-loaded')
          const created = await createInkRenderer(canvas, projectRef.current, noise)
          if (disposed || stopped || !created) {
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
        measureFrom = 0
        last = performance.now()
        schedule()
      })
      intersection.observe(frameEl)

      const onVisibility = () => {
        measureFrom = 0
        last = performance.now()
        schedule()
      }
      document.addEventListener('visibilitychange', onVisibility)

      // Contexte perdu : on arrête la boucle et l'image fixe reprend la place.
      // Si le navigateur le restaure, WebGL repart.
      const onLost = (event: Event) => {
        event.preventDefault()
        cancelAnimationFrame(raf)
        raf = 0
        renderer = null
        revealed = false
        measureFrom = 0
        setReady(false)
      }
      const onRestored = () => {
        if (!disposed && !stopped) void init()
      }
      canvas.addEventListener('webglcontextlost', onLost)
      canvas.addEventListener('webglcontextrestored', onRestored)

      return () => {
        disposed = true
        cancelAnimationFrame(startFrame)
        cancelAnimationFrame(raf)
        if (hasIdle) window.cancelIdleCallback(idleHandle)
        else window.clearTimeout(idleHandle)
        resizeObserver.disconnect()
        intersection.disconnect()
        document.removeEventListener('visibilitychange', onVisibility)
        canvas.removeEventListener('webglcontextlost', onLost)
        canvas.removeEventListener('webglcontextrestored', onRestored)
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
      className={[
        styles.frame,
        ready ? styles.ready : '',
        secret ? clicks.className : '',
        className ?? '',
      ]
        .join(' ')
        .trim()}
      onClick={secret ? clicks.onClick : undefined}
    >
      <InkImage
        project={project}
        className={styles.still}
        sizes={STILL_SIZES}
        priority
        onShown={() => mark('ink:still-shown')}
      />
      <canvas ref={canvasRef} className={styles.canvas} />
      <div className={styles.grain} aria-hidden="true" />
      {children}
    </div>
  )
}
