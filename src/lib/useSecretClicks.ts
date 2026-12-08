import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GAME_PATH } from '@/data/game'
import styles from '@/components/SecretClicks.module.css'
import { REDUCED_MOTION_QUERY, useMediaQuery } from './useMediaQuery'

const CLICKS = 5
const WINDOW_MS = 2000
const TREMBLE_AT = 3
const TREMBLE_MS = 120
const SPECIAL_MS = 400

type Stage = 'idle' | 'tremble' | 'special'

/**
 * Cinq clics ou taps en moins de 2 secondes : au 3e un léger tressaillement, au 5e la texture
 * spéciale pendant 400 ms, puis la page du jeu. En mouvement réduit, passage direct à la page.
 */
export function useSecretClicks() {
  const navigate = useNavigate()
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY)
  const [stage, setStage] = useState<Stage>('idle')
  const times = useRef<number[]>([])
  const timer = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const onClick = () => {
    if (stage === 'special') return
    const now = performance.now()
    times.current = [...times.current.filter((t) => now - t < WINDOW_MS), now]
    const count = times.current.length
    if (count >= CLICKS) {
      times.current = []
      window.clearTimeout(timer.current)
      if (reduced) {
        navigate(GAME_PATH)
        return
      }
      setStage('special')
      timer.current = window.setTimeout(() => navigate(GAME_PATH), SPECIAL_MS)
    } else if (count === TREMBLE_AT && !reduced) {
      // Les images fixes du jeu se chargent pendant le tressaillement.
      for (const width of [480, 960]) new Image().src = `/img/jeu-${width}.webp`
      setStage('tremble')
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setStage('idle'), TREMBLE_MS)
    }
  }

  return {
    onClick,
    special: stage === 'special',
    className: stage === 'tremble' ? styles.tremble : '',
  }
}
