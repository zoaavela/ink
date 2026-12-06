import { Link } from 'react-router-dom'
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
    </ul>
  )
}
