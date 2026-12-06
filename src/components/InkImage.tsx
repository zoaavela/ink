import { useContext } from 'react'
import type { Project } from '@/data/projects'
import { DUOS, cssRgb } from '@/lib/ink/palettes'
import { PreviewsContext } from '@/lib/previews'
import styles from './InkImage.module.css'

/** Largeurs générées au build par scripts/ink-images.mjs. */
const SMALL = 480
const LARGE = 960

interface Props {
  project: Project
  className?: string
  sizes?: string
  /** Image visible dès l'ouverture : chargée tout de suite et en priorité. */
  priority?: boolean
  /** Appelé quand l'image est affichée (décodée). */
  onShown?: () => void
}

/**
 * Texture fixe 4:3 (WebP, deux tailles), décorative. Un aperçu flou de 24 px, déjà dans
 * le HTML, s'affiche sous l'image pendant son chargement.
 */
export default function InkImage({
  project,
  className,
  sizes = 'calc(100vw - 32px)',
  priority = false,
  onShown,
}: Props) {
  const preview = useContext(PreviewsContext)[project.slug]
  const path = `/img/${project.slug}`
  return (
    <span
      className={`${styles.wrap} ${className ?? ''}`}
      style={{ backgroundColor: cssRgb(DUOS[project.duo].light) }}
    >
      {preview && (
        <span className={styles.preview} style={{ backgroundImage: `url(${preview})` }} />
      )}
      <img
        className={styles.image}
        src={`${path}-${SMALL}.webp`}
        srcSet={`${path}-${SMALL}.webp ${SMALL}w, ${path}-${LARGE}.webp ${LARGE}w`}
        sizes={sizes}
        width={SMALL}
        height={(SMALL * 3) / 4}
        alt=""
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        ref={(el) => {
          if (el?.complete && el.naturalWidth) onShown?.()
        }}
        onLoad={onShown}
      />
    </span>
  )
}
