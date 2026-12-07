import type { Project } from '@/data/projects'
import styles from './WordCloud.module.css'

/** Générateur déterministe : mêmes positions au pré-rendu et dans le navigateur. */
function random(seed: number) {
  let s = Math.floor(seed * 1000) % 2147483647 || 1
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

type Kind = 'main' | 'key'

interface Word {
  text: string
  kind: Kind
}

/**
 * Nuage de mots d'un projet, en dérive lente sur la texture. Les technologies sont grandes,
 * les mots-clés moyens. Certains mots grossissent, d'autres
 * apparaissent et s'effacent en alternance.
 */
export default function WordCloud({ project }: { project: Project }) {
  const words: Word[] = [
    ...project.stack.map((text): Word => ({ text, kind: 'main' })),
    ...project.keywords.map((text): Word => ({ text, kind: 'key' })),
  ]
  const next = random(project.seed)
  const band = 82 / words.length
  return (
    <ul key={project.slug} className={styles.cloud} aria-hidden="true">
      {words.map((word, i) => {
        const effect =
          word.kind === 'main'
            ? styles.grow
            : i % 3 === 0
              ? styles.blink
              : i % 3 === 1
                ? styles.swell
                : ''
        return (
          <li
            key={word.text}
            className={`${styles.word} ${styles[word.kind]} ${effect}`}
            style={{
              top: `${6 + i * band + next() * band * 0.4}%`,
              left: `${4 + next() * 50}%`,
              ['--dx' as string]: `${Math.round((next() - 0.5) * 160)}px`,
              ['--dy' as string]: `${Math.round((next() - 0.5) * 40)}px`,
              ['--drift' as string]: `${14 + Math.round(next() * 12)}s`,
              ['--pulse' as string]: `${5 + Math.round(next() * 5)}s`,
              ['--delay' as string]: `${-Math.round(next() * 14)}s`,
              ['--enter' as string]: `${i * 70}ms`,
            }}
          >
            <span>{word.text}</span>
          </li>
        )
      })}
    </ul>
  )
}
