import type { Project } from '@/data/projects'
import styles from './ProjectInfo.module.css'

interface Props {
  /** Null quand la texture affichée n'est pas celle d'un projet : le panneau reste vide. */
  project: Project | null
  swapping: boolean
  className?: string
}

export default function ProjectInfo({ project, swapping, className }: Props) {
  return (
    <div
      className={`${styles.info} ${swapping ? styles.swap : ''} ${className ?? ''}`}
      aria-live="polite"
    >
      {project && (
        <div className={styles.inner}>
          <p className={styles.text}>{project.summary}</p>
          <p className={styles.meta}>{project.stack.join(', ')}</p>
        </div>
      )}
    </div>
  )
}
