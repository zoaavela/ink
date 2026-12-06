import type { ReactNode } from 'react'
import styles from './IconLabel.module.css'

interface Props {
  children: ReactNode
  icon?: ReactNode
  after?: ReactNode
  /** Sur téléphone, seul l'icône reste visible (le lien porte un aria-label). */
  collapse?: boolean
  underline?: boolean
}

export default function IconLabel({ children, icon, after, collapse, underline }: Props) {
  return (
    <span className={`${styles.label} ${collapse ? styles.collapse : ''}`}>
      {icon}
      <span className={`${styles.text} ${underline ? styles.underline : ''}`}>{children}</span>
      {after}
    </span>
  )
}
