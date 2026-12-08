import { Link } from 'react-router-dom'
import GlitchWord from '@/components/GlitchWord'
import InkTexture from '@/components/InkTexture'
import { gameTexture } from '@/data/game'
import styles from './Game.module.css'

export default function Game() {
  return (
    <main className={styles.screen}>
      <div className={styles.texture} aria-hidden="true">
        <InkTexture project={gameTexture} />
      </div>
      <div className={styles.bar}>
        <Link to="/" className={styles.back}>
          Retour
        </Link>
      </div>
      <h1 className={styles.word} aria-label="Jeu">
        <GlitchWord />
      </h1>
    </main>
  )
}
