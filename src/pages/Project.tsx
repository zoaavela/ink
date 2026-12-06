import { Link, useParams } from 'react-router-dom'
import IconLabel from '@/components/IconLabel'
import { BackIcon, ExternalIcon } from '@/components/icons'
import InkTexture from '@/components/InkTexture'
import KeyValue from '@/components/KeyValue'
import { findIndex, projects } from '@/data/projects'
import { site } from '@/data/site'
import type { HomeState } from '@/lib/navigation'
import NotFound from './NotFound'
import styles from './Project.module.css'

export default function Project() {
  const { slug } = useParams()
  const index = findIndex(slug)
  const project = projects[index]
  if (!project) return <NotFound />

  const previous = projects[(index - 1 + projects.length) % projects.length]
  const next = projects[(index + 1) % projects.length]
  const back: HomeState = { current: project.slug }

  const rows: Array<readonly [string, string]> = [
    ['Catégorie', project.category],
    ['Stack', project.stack.join(', ')],
    ['Rôle', project.role],
    ['Année', project.year],
  ]
  if (project.exemple) rows.push(['Statut', 'Exemple'])

  return (
    <main>
      <article>
        <div className={styles.head}>
          <div className={styles.texture} aria-hidden="true">
            <InkTexture ink={project} />
          </div>
          <div className={styles.bar}>
            <Link to="/" state={back} className={styles.barItem}>
              <IconLabel icon={<BackIcon />}>Retour</IconLabel>
            </Link>
            <span className={styles.barItem}>{site.name}</span>
          </div>
        </div>
        <div className={styles.body}>
          <div>
            <h1 className={styles.title}>{project.title}</h1>
            <KeyValue rows={rows} />
          </div>
          <div className={styles.text}>
            <h2>Le projet</h2>
            <p>{project.text}</p>
            <h2>Ce que j'ai fait</h2>
            <p>{project.did}</p>
            <h2>Ce que j'ai appris</h2>
            <p>{project.learned}</p>
            {(project.demoUrl || project.codeUrl) && (
              <div className={styles.links}>
                {project.demoUrl && (
                  <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                    <IconLabel after={<ExternalIcon />} underline>
                      Voir la démo
                    </IconLabel>
                  </a>
                )}
                {project.codeUrl && (
                  <a href={project.codeUrl} target="_blank" rel="noopener noreferrer">
                    <IconLabel after={<ExternalIcon />} underline>
                      Voir le code
                    </IconLabel>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </article>
      {previous && next && (
        <nav className={styles.pager} aria-label="Autres projets">
          <Link to={`/projets/${previous.slug}`} className={styles.pagerItem}>
            <span className={styles.pagerLabel}>Projet précédent</span>
            <span>{previous.title}</span>
          </Link>
          <Link to={`/projets/${next.slug}`} className={`${styles.pagerItem} ${styles.pagerNext}`}>
            <span className={styles.pagerLabel}>Projet suivant</span>
            <span>{next.title}</span>
          </Link>
        </nav>
      )}
    </main>
  )
}
