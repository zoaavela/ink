import PlainPage from '@/components/PlainPage'
import styles from './NotFound.module.css'

export default function NotFound() {
  return (
    <PlainPage title="Page introuvable">
      <p>Cette adresse ne mène à aucune page.</p>
      <p className={styles.hint}>Perdu ? Essaie play</p>
    </PlainPage>
  )
}
