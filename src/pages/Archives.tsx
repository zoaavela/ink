import { useState } from 'react'
import { Link } from 'react-router-dom'
import PlainPage from '@/components/PlainPage'
import { projects } from '@/data/projects'
import styles from './Archives.module.css'

const CATEGORIES = ['Dev', 'Data', 'DevOps'] as const

export default function Archives() {
  const [filter, setFilter] = useState<string | null>(null)
  const rows = projects
    .filter((p) => !filter || p.category === filter)
    .sort((a, b) => b.year.localeCompare(a.year))

  return (
    <PlainPage title="Archives" wide>
      <div className={styles.filters} role="group" aria-label="Filtrer par catégorie">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            className={styles.filter}
            aria-pressed={filter === category}
            onClick={() => setFilter(filter === category ? null : category)}
          >
            {category}
          </button>
        ))}
      </div>
      <table className={styles.table}>
        <thead className={styles.head}>
          <tr>
            <th scope="col">Projet</th>
            <th scope="col">Année</th>
            <th scope="col">Catégorie</th>
            <th scope="col">Liens</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((project) => (
            <tr key={project.slug} className={styles.row}>
              <td className={styles.title}>
                <Link to={`/projets/${project.slug}`} className={styles.rowLink}>
                  {project.title}
                </Link>
              </td>
              <td className={styles.year}>{project.year}</td>
              <td className={styles.category}>{project.category}</td>
              <td className={styles.links}>
                {project.demoUrl && (
                  <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                    Démo
                  </a>
                )}
                {project.codeUrl && (
                  <a href={project.codeUrl} target="_blank" rel="noopener noreferrer">
                    Code
                  </a>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </PlainPage>
  )
}
