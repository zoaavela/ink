import { Link } from 'react-router-dom'
import type { Project } from '@/data/projects'
import styles from './ProjectList.module.css'

interface Props {
  projects: Project[]
  current: number
  onSelect: (index: number) => void
}

export default function ProjectList({ projects, current, onSelect }: Props) {
  return (
    <ul>
      {projects.map((project, i) => (
        <li key={project.slug} className={styles.item} data-index={i}>
          <Link
            to={`/projets/${project.slug}`}
            className={styles.row}
            aria-current={i === current ? 'true' : undefined}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch') onSelect(i)
            }}
            onFocus={() => onSelect(i)}
          >
            <span className={styles.title}>{project.title}</span>
            <span className={styles.year}>{project.year}</span>
            <span className={styles.desc}>
              <span className={styles.descInner}>
                <span className={styles.descText}>{project.summary}</span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
