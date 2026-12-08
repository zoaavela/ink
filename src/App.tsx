import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import TitleGlitch from '@/components/TitleGlitch'
import ScrollToTop from '@/components/ScrollToTop'
import { markHydrated } from '@/lib/hydration'
import PageMeta from '@/components/PageMeta'
import SecretShortcut from '@/components/SecretShortcut'
import Archives from '@/pages/Archives'
import Contact from '@/pages/Contact'
import Game from '@/pages/Game'
import Home from '@/pages/Home'
import Legal from '@/pages/Legal'
import NotFound from '@/pages/NotFound'
import Parcours from '@/pages/Parcours'
import Project from '@/pages/Project'

export default function App() {
  useEffect(() => {
    markHydrated()
  }, [])

  return (
    <>
      <PageMeta />
      <TitleGlitch />
      <ScrollToTop />
      <SecretShortcut />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projets/:slug" element={<Project />} />
        <Route path="/parcours" element={<Parcours />} />
        <Route path="/jeu" element={<Game />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/archives" element={<Archives />} />
        <Route path="/mentions-legales" element={<Legal />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
