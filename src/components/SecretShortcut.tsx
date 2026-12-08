import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { GAME_PATH } from '@/data/game'

const CODE = 'play'
/** Au-delà de ce délai sans frappe, la saisie repart de zéro. */
const RESET_MS = 2000

function isField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT'
  )
}

/** Taper « play » n'importe où mène à la page du jeu, sauf dans un champ de saisie. */
export default function SecretShortcut() {
  const navigate = useNavigate()

  useEffect(() => {
    let typed = ''
    let last = 0
    const onKeyDown = (event: KeyboardEvent) => {
      if (isField(event.target)) {
        typed = ''
        return
      }
      if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return
      if (event.timeStamp - last > RESET_MS) typed = ''
      last = event.timeStamp
      typed = (typed + event.key.toLowerCase()).slice(-CODE.length)
      if (typed !== CODE) return
      typed = ''
      if (window.location.pathname.replace(/\/+$/, '') !== GAME_PATH) navigate(GAME_PATH)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [navigate])

  return null
}
