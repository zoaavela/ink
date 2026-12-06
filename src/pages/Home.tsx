import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import InkTexture from '@/components/InkTexture'
import ProjectInfo from '@/components/ProjectInfo'
import ProjectList from '@/components/ProjectList'
import { findIndex, projects } from '@/data/projects'
import { isFilled, site } from '@/data/site'
import { isHydrated } from '@/lib/hydration'
import { readHomeState } from '@/lib/navigation'
import { REDUCED_MOTION_QUERY, useMediaQuery } from '@/lib/useMediaQuery'
import styles from './Home.module.css'

const SWAP_DELAY = 120

function initialIndex(state: unknown): number {
  if (!isHydrated()) return 0
  return Math.max(0, findIndex(readHomeState(state) ?? undefined))
}

export default function Home() {
  const location = useLocation()
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY)
  const [current, setCurrent] = useState(() => initialIndex(location.state))
  const [shown, setShown] = useState(current)
  const [swapping, setSwapping] = useState(false)
  const currentRef = useRef(current)
  const timer = useRef<number>(0)

  const select = (index: number) => {
    if (index === currentRef.current) return
    currentRef.current = index
    setCurrent(index)
    window.clearTimeout(timer.current)
    setSwapping(true)
    timer.current = window.setTimeout(
      () => {
        setShown(index)
        setSwapping(false)
      },
      reduced ? 0 : SWAP_DELAY,
    )
  }

  const project = projects[current] ?? projects[0]
  const infoProject = projects[shown] ?? projects[0]
  if (!project || !infoProject) return null

  const contactHref = isFilled(site.email) ? `mailto:${site.email}` : null

  return (
    <main className={styles.wrap}>
      <section className={styles.left}>
        <div className={styles.top}>
          <h1 className={styles.name}>{site.name}</h1>
          <nav className={styles.nav} aria-label="Liens">
            <a href={site.cv}>CV</a>
            <a href={site.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            {contactHref ? (
              <a href={contactHref}>Contact</a>
            ) : (
              <Link to="/mentions-legales">Contact</Link>
            )}
          </nav>
        </div>
        <div className={styles.list}>
          <h2 className={styles.label}>Projets</h2>
          <ProjectList projects={projects} current={current} onSelect={select} />
        </div>
        <ProjectInfo project={infoProject} swapping={swapping} />
        <footer className={styles.footer}>
          <Link to="/mentions-legales">Mentions légales</Link>
        </footer>
      </section>
      <section className={styles.right} aria-hidden="true">
        <InkTexture ink={project} />
      </section>
    </main>
  )
}
