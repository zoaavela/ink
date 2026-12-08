import { useEffect, useState } from 'react'
import { GLITCH_STILL, GLITCH_WORDS } from '@/data/game'
import { REDUCED_MOTION_QUERY, useMediaQuery } from '@/lib/useMediaQuery'

const STEP_MS = 1400

/** Mot qui alterne lentement entre plusieurs graphies. Fixe en mouvement réduit. */
export default function GlitchWord({ className }: { className?: string }) {
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY)
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (reduced) return
    const timer = window.setInterval(() => setIndex((n) => (n + 1) % GLITCH_WORDS.length), STEP_MS)
    return () => window.clearInterval(timer)
  }, [reduced])

  return (
    <span className={className} aria-hidden="true">
      {reduced ? GLITCH_STILL : GLITCH_WORDS[index]}
    </span>
  )
}
