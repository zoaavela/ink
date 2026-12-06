import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import IconLabel from '@/components/IconLabel'
import { CvIcon, GithubIcon, MailIcon } from '@/components/icons'
import InkTexture from '@/components/InkTexture'
import ProjectInfo from '@/components/ProjectInfo'
import ProjectList from '@/components/ProjectList'
import { findIndex, projects } from '@/data/projects'
import { isFilled, site } from '@/data/site'
import { isHydrated } from '@/lib/hydration'
import { readHomeState } from '@/lib/navigation'
import { MOBILE_QUERY, REDUCED_MOTION_QUERY, useMediaQuery } from '@/lib/useMediaQuery'
import { useScrollSelect } from '@/lib/useScrollSelect'
import styles from './Home.module.css'

const SWAP_DELAY = 120
const ignore = () => {}

function initialIndex(state: unknown): number {
  if (!isHydrated()) return 0
  return Math.max(0, findIndex(readHomeState(state) ?? undefined))
}

export default function Home() {
  const location = useLocation()
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY)
  const mobile = useMediaQuery(MOBILE_QUERY)
  const listRef = useRef<HTMLDivElement>(null)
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

  // Sur téléphone, le projet courant suit le défilement.
  useScrollSelect(mobile, listRef, select)

  // Au retour d'une page projet, la liste se replace sur ce projet.
  useEffect(() => {
    if (!window.matchMedia(MOBILE_QUERY).matches) return
    const index = findIndex(readHomeState(location.state) ?? undefined)
    const row = listRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`)
    if (!row) return
    const box = row.getBoundingClientRect()
    window.scrollTo(0, box.top + window.scrollY + box.height / 2 - window.innerHeight / 2)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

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
            <a href={site.cv} aria-label="CV">
              <IconLabel icon={<CvIcon />} collapse>
                CV
              </IconLabel>
            </a>
            <a href={site.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <IconLabel icon={<GithubIcon />} collapse>
                GitHub
              </IconLabel>
            </a>
            {contactHref ? (
              <a href={contactHref} aria-label="Contact">
                <IconLabel icon={<MailIcon />} collapse>
                  Contact
                </IconLabel>
              </a>
            ) : (
              <Link to="/mentions-legales" aria-label="Contact">
                <IconLabel icon={<MailIcon />} collapse>
                  Contact
                </IconLabel>
              </Link>
            )}
          </nav>
        </div>
        <div className={styles.list} ref={listRef}>
          <h2 className={styles.label}>Projets</h2>
          <ProjectList projects={projects} current={current} onSelect={mobile ? ignore : select} />
        </div>
        <ProjectInfo project={infoProject} swapping={swapping} className={styles.info} />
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
