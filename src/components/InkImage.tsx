import type { Project } from '@/data/projects'
import { DUOS, cssRgb } from '@/lib/ink/palettes'
import styles from './InkImage.module.css'

/** Largeurs générées au build par scripts/ink-images.mjs. */
const SMALL = 480
const LARGE = 960

interface Props {
  project: Project
  className?: string
  sizes?: string
}

/** Texture fixe 4:3 (WebP, deux tailles), décorative, chargée à la demande. */
export default function InkImage({ project, className, sizes = 'calc(100vw - 32px)' }: Props) {
  const path = `/img/${project.slug}`
  return (
    <img
      className={`${styles.image} ${className ?? ''}`}
      src={`${path}-${SMALL}.webp`}
      srcSet={`${path}-${SMALL}.webp ${SMALL}w, ${path}-${LARGE}.webp ${LARGE}w`}
      sizes={sizes}
      width={SMALL}
      height={(SMALL * 3) / 4}
      alt=""
      loading="lazy"
      decoding="async"
      style={{ backgroundColor: cssRgb(DUOS[project.duo].light) }}
    />
  )
}
