import { Link } from 'react-router-dom'
import GlitchWord from '@/components/GlitchWord'
import { GAME_PATH, GAME_YEAR, gameTexture } from '@/data/game'
import type { Project } from '@/data/projects'
import InkImage from './InkImage'
import styles from './ProjectBlocks.module.css'

/** Liste verticale pour téléphone : une texture fixe, le titre, l'année et la description. */
export default function ProjectBlocks({ projects }: { projects: Project[] }) {
  return (
    <ul className={styles.list}>
      {projects.map((project, index) => (
        <li key={project.slug} data-slug={project.slug}>
          <Link to={`/projets/${project.slug}`} className={styles.block}>
            <InkImage project={project} className={styles.image} priority={index === 0} />
            <span className={styles.meta}>
              <span className={styles.title}>{project.title}</span>
              <span className={styles.year}>{project.year}</span>
            </span>
            <span className={styles.desc}>{project.summary}</span>
          </Link>
        </li>
      ))}
      <li data-slug={gameTexture.slug}>
        <Link to={GAME_PATH} className={styles.block} aria-label="Jeu">
          <InkImage project={gameTexture} className={styles.image} />
          <span className={styles.meta}>
            <GlitchWord className={`${styles.title} ${styles.game}`} />
            <span className={styles.year}>{GAME_YEAR}</span>
          </span>
        </Link>
      </li>
    </ul>
  )
}
