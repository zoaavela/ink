import { Link } from 'react-router-dom'
import GlitchWord from '@/components/GlitchWord'
import { GAME_PATH, GAME_YEAR } from '@/data/game'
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
          </Link>
        </li>
      ))}
      <li className={styles.item} data-index={projects.length}>
        <Link
          to={GAME_PATH}
          className={`${styles.row} ${styles.game}`}
          aria-label="Jeu"
          onPointerEnter={(e) => {
            if (e.pointerType !== 'touch') onSelect(projects.length)
          }}
          onFocus={() => onSelect(projects.length)}
        >
          <GlitchWord className={styles.title} />
          <span className={styles.year}>{GAME_YEAR}</span>
        </Link>
      </li>
    </ul>
  )
}
