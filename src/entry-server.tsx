import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from '@/App'
import { projects } from '@/data/projects'
import { site } from '@/data/site'
import { DUOS } from '@/lib/ink/palettes'
import { getPageMeta } from '@/lib/pageMeta'

export function render(url: string): string {
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  )
}

/** Adresses à pré-rendre, avec le fichier de sortie. */
export function listRoutes(): Array<{ path: string; file: string; status: number }> {
  return [
    { path: '/', file: 'index.html', status: 200 },
    ...projects.map((p) => ({
      path: `/projets/${p.slug}`,
      file: `projets/${p.slug}/index.html`,
      status: 200,
    })),
    { path: '/archives', file: 'archives/index.html', status: 200 },
    { path: '/mentions-legales', file: 'mentions-legales/index.html', status: 200 },
    { path: '/introuvable', file: '404.html', status: 404 },
  ]
}

export { DUOS, getPageMeta, projects, site }
