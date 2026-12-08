import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from '@/App'
import { gameTexture } from '@/data/game'
import { projects } from '@/data/projects'
import { site } from '@/data/site'
import { DUOS } from '@/lib/ink/palettes'
import { getPageMeta } from '@/lib/pageMeta'
import { PreviewsContext, type Previews } from '@/lib/previews'

export function render(url: string, previews: Previews): string {
  return renderToString(
    <PreviewsContext.Provider value={previews}>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </PreviewsContext.Provider>,
  )
}

/** Adresses à pré-rendre, avec le fichier de sortie. */
export function listRoutes(): Array<{
  path: string
  file: string
  status: number
  sitemap?: boolean
}> {
  return [
    { path: '/', file: 'index.html', status: 200 },
    ...projects.map((p) => ({
      path: `/projets/${p.slug}`,
      file: `projets/${p.slug}/index.html`,
      status: 200,
    })),
    { path: '/parcours', file: 'parcours/index.html', status: 200 },
    { path: '/jeu', file: 'jeu/index.html', status: 200, sitemap: false },
    { path: '/contact', file: 'contact/index.html', status: 200 },
    { path: '/archives', file: 'archives/index.html', status: 200 },
    { path: '/mentions-legales', file: 'mentions-legales/index.html', status: 200 },
    { path: '/introuvable', file: '404.html', status: 404 },
  ]
}

export { DUOS, gameTexture, getPageMeta, projects, site }
