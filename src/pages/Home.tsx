import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import InkTexture from '@/components/InkTexture'
import ProjectBlocks from '@/components/ProjectBlocks'
import ProjectInfo from '@/components/ProjectInfo'
import ProjectList from '@/components/ProjectList'
import { projects } from '@/data/projects'
import { isFilled, site } from '@/data/site'
import { isHydrated } from '@/lib/hydration'
import { readHomeState } from '@/lib/navigation'
import { MOBILE_QUERY, REDUCED_MOTION_QUERY, useMediaQuery } from '@/lib/useMediaQuery'
import styles from './Home.module.css'

const SWAP_DELAY = 120
const featured = projects.filter((p) => p.selection)

function initialIndex(state: unknown): number {
  if (!isHydrated()) return 0
  const slug = readHomeState(state)
  return Math.max(
    0,
    featured.findIndex((p) => p.slug === slug),
  )
}

export default function Home() {
  const location = useLocation()
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY)
  const [current, setCurrent] = useState(() => initialIndex(location.state))
  const [shown, setShown] = useState(current)
  const [swapping, setSwapping] = useState(false)
  const currentRef = useRef(current)
  const timer = useRef<number>(0)
  const blocksRef = useRef<HTMLDivElement>(null)

  // Ordinateur : le survol et le focus changent le projet courant.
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

  // Téléphone : au retour d'une page projet, la liste se replace sur son bloc.
  useEffect(() => {
    if (!window.matchMedia(MOBILE_QUERY).matches) return
    const slug = readHomeState(location.state)
    const block = slug
      ? blocksRef.current?.querySelector<HTMLElement>(`[data-slug="${CSS.escape(slug)}"]`)
      : null
    if (block) window.scrollTo(0, block.getBoundingClientRect().top + window.scrollY - 16)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const project = featured[current] ?? featured[0]
  const infoProject = featured[shown] ?? featured[0]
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
          <ProjectList projects={featured} current={current} onSelect={select} />
          <Link to="/archives" className={styles.all}>
            Tous les projets
          </Link>
        </div>
        <ProjectInfo project={infoProject} swapping={swapping} className={styles.info} />
        <footer className={styles.footer}>
          <Link to="/mentions-legales">Mentions légales</Link>
        </footer>
      </section>
      <section className={styles.right} aria-hidden="true">
        <InkTexture project={project} />
      </section>
      <div className={styles.blocks} ref={blocksRef}>
        <h2 className={styles.label}>Projets</h2>
        <ProjectBlocks projects={featured} />
        <Link to="/archives" className={styles.all}>
          Tous les projets
        </Link>
      </div>
    </main>
  )
}
