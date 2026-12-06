import type { Project } from '@/data/projects'
import styles from './ProjectInfo.module.css'

interface Props {
  project: Project
  swapping: boolean
}

export default function ProjectInfo({ project, swapping }: Props) {
  return (
    <div className={`${styles.info} ${swapping ? styles.swap : ''}`} aria-live="polite">
      <div className={styles.inner}>
        <p className={styles.text}>{project.summary}</p>
        <p className={styles.meta}>{project.stack.join(', ')}</p>
      </div>
    </div>
  )
}
