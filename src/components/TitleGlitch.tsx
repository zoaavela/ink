import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { site } from '@/data/site'
import { getPageMeta } from '@/lib/pageMeta'
import { MAX_DELAY_MS, MIN_DELAY_MS, STEP_MS, glitchTitle } from '@/lib/titleGlitch'
import { REDUCED_MOTION_QUERY, useMediaQuery } from '@/lib/useMediaQuery'

/**
 * Brouille brièvement le prénom dans le titre de l'onglet, toutes les 3 à 6 secondes.
 * Le titre du HTML pré-rendu n'est jamais modifié : tout se passe en JavaScript, après le chargement.
 */
export default function TitleGlitch() {
  const { pathname } = useLocation()
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY)

  useEffect(() => {
    if (reduced) return
    const real = getPageMeta(pathname).title
    if (glitchTitle(real, site.name, Math.random) === null) return

    let timer = 0
    const wait = () => {
      timer = window.setTimeout(burst, MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS))
    }
    // 3 ou 4 étapes de 100 ms, puis retour exact au vrai titre.
    const burst = () => {
      const steps = 3 + Math.floor(Math.random() * 2)
      let done = 0
      const step = () => {
        if (done < steps) {
          document.title = glitchTitle(real, site.name, Math.random) ?? real
          done++
          timer = window.setTimeout(step, STEP_MS)
        } else {
          document.title = real
          wait()
        }
      }
      step()
    }
    wait()

    return () => {
      window.clearTimeout(timer)
      document.title = real
    }
  }, [pathname, reduced])

  return null
}
