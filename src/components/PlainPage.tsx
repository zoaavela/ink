import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { site } from '@/data/site'
import styles from './PlainPage.module.css'

interface Props {
  title: string
  children: ReactNode
  /** Contenu plus large que la mesure de lecture (tableaux). */
  wide?: boolean
}

/** Page de texte sans texture : 404 et mentions légales. */
export default function PlainPage({ title, children, wide }: Props) {
  return (
    <main>
      <div className={styles.bar}>
        <Link to="/" className={styles.barItem}>
          Retour
        </Link>
        <span className={styles.barItem}>{site.name}</span>
      </div>
      <div className={styles.body}>
        <h1 className={styles.title}>{title}</h1>
        <div className={`${styles.text} ${wide ? styles.wide : ''}`}>{children}</div>
      </div>
    </main>
  )
}
