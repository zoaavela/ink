import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BackIcon } from '@/components/icons'
import IconLabel from '@/components/IconLabel'
import { site } from '@/data/site'
import styles from './PlainPage.module.css'

interface Props {
  title: string
  children: ReactNode
}

/** Page de texte sans texture : 404 et mentions légales. */
export default function PlainPage({ title, children }: Props) {
  return (
    <main>
      <div className={styles.bar}>
        <Link to="/" className={styles.barItem}>
          <IconLabel icon={<BackIcon />}>Retour</IconLabel>
        </Link>
        <span className={styles.barItem}>{site.name}</span>
      </div>
      <div className={styles.body}>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.text}>{children}</div>
      </div>
    </main>
  )
}
