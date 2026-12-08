/*
 * Après le build client et le build serveur (dist-ssr) :
 *  - pré-rend chaque page dans dist/
 *  - génère les images de partage, robots.txt et sitemap.xml
 * Variables d'environnement (voir .env.example) : SITE_URL, ANALYTICS_SRC, ANALYTICS_DOMAIN.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { renderInk, upscale } from './ink-cpu.mjs'
import { IMAGE_WIDTHS, inkPreview, inkWebp } from './ink-images.mjs'
import { encodePng } from './png.mjs'

try {
  process.loadEnvFile('.env')
} catch {
  // pas de fichier .env : on lit seulement l'environnement
}

const siteUrl = (process.env.SITE_URL ?? '').replace(/\/+$/, '')
const analyticsSrc = process.env.ANALYTICS_SRC ?? ''
const analyticsDomain = process.env.ANALYTICS_DOMAIN ?? ''
const warnings = []
if (!siteUrl) warnings.push('SITE_URL absent : pas de canonical, og:url ni sitemap.xml')
if (!analyticsSrc || !analyticsDomain)
  warnings.push("ANALYTICS_SRC ou ANALYTICS_DOMAIN absent : pas de mesure d'audience")

/** Identique à STILL_SIZES de src/components/InkTexture.tsx. */
const STILL_SIZES = '(max-width: 799.98px) calc(100vw - 32px), 60vw'

const dist = path.resolve('dist')
const ssr = await import(pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href)
const { render, listRoutes, getPageMeta, projects, site, DUOS, gameTexture } = ssr

const escapeAttr = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
const escapeText = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')

async function write(file, content) {
  const target = path.join(dist, file)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, content)
}

// Images de partage : capture fixe de la texture de chaque projet
const OG_WIDTH = 600
const OG_HEIGHT = 315
async function shareImage(name, project) {
  const rgb = renderInk(project, DUOS[project.duo], OG_WIDTH, OG_HEIGHT)
  const big = upscale(rgb, OG_WIDTH, OG_HEIGHT, 2)
  await write(`og/${name}.png`, encodePng(OG_WIDTH * 2, OG_HEIGHT * 2, big))
}
// La texture du jeu a ses images fixes, mais ni image de partage ni page projet.
const textures = [...projects, gameTexture]
for (const project of textures) {
  for (const width of IMAGE_WIDTHS) {
    await write(
      `img/${project.slug}-${width}.webp`,
      await inkWebp(project, DUOS[project.duo], width),
    )
  }
}
// Aperçus flous de 24 px, intégrés au HTML (flou immédiat avant l'image fixe)
const previews = {}
for (const project of textures)
  previews[project.slug] = await inkPreview(project, DUOS[project.duo])
const previewsJson = JSON.stringify(previews).replace(/</g, '\\u003c')

await shareImage('accueil', projects[0])
for (const project of projects) await shareImage(project.slug, project)

function headTags(pathname) {
  const meta = getPageMeta(pathname)
  const imagePath = `/og/${meta.imageSlug ?? 'accueil'}.png`
  const image = siteUrl + imagePath
  const url = siteUrl ? siteUrl + (pathname === '/' ? '/' : pathname) : ''
  const tags = [
    `<title>${escapeText(meta.title)}</title>`,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
  ]
  if (!meta.index) tags.push('<meta name="robots" content="noindex" />')
  if (url && meta.index) tags.push(`<link rel="canonical" href="${escapeAttr(url)}" />`)
  tags.push(
    '<meta property="og:type" content="website" />',
    '<meta property="og:locale" content="fr_FR" />',
    `<meta property="og:site_name" content="${escapeAttr(site.name)}" />`,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    `<meta property="og:image" content="${escapeAttr(image)}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
  )
  if (url && meta.index) tags.push(`<meta property="og:url" content="${escapeAttr(url)}" />`)
  // Image fixe de la texture affichée au chargement : préchargée en priorité.
  const stillSlug =
    pathname === '/'
      ? projects.find((p) => p.selection)?.slug
      : pathname.match(/^\/projets\/([^/]+)$/)?.[1]
  if (stillSlug && projects.some((p) => p.slug === stillSlug)) {
    const base = `/img/${stillSlug}`
    tags.push(
      `<link rel="preload" as="image" type="image/webp" href="${base}-480.webp" imagesrcset="${base}-480.webp 480w, ${base}-960.webp 960w" imagesizes="${STILL_SIZES}" fetchpriority="high" />`,
    )
  }
  tags.push(`<script type="application/json" id="ink-previews">${previewsJson}</script>`)
  if (analyticsSrc && analyticsDomain)
    tags.push(
      `<script defer data-domain="${escapeAttr(analyticsDomain)}" src="${escapeAttr(analyticsSrc)}"></script>`,
    )
  return tags.join('\n    ')
}

const template = await readFile(path.join(dist, 'index.html'), 'utf8')
if (!template.includes('<div id="root"></div>')) throw new Error('Conteneur #root introuvable')

for (const route of listRoutes()) {
  const html = template
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/<meta name="description"[^>]*>\s*/, '')
    .replace('</head>', `    ${headTags(route.path)}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${render(route.path, previews)}</div>`)
  await write(route.file, html)
  console.log(`pré-rendu ${route.path} -> ${route.file}`)
}

// robots.txt et sitemap.xml
const robots = ['User-agent: *', 'Allow: /']
if (siteUrl) robots.push('', `Sitemap: ${siteUrl}/sitemap.xml`)
await write('robots.txt', robots.join('\n') + '\n')

if (siteUrl) {
  const pages = listRoutes().filter((r) => r.status === 200 && r.sitemap !== false)
  const urls = pages
    .map((r) => `  <url><loc>${escapeText(siteUrl + (r.path === '/' ? '/' : r.path))}</loc></url>`)
    .join('\n')
  await write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  )
}

for (const warning of warnings) console.warn(`avertissement : ${warning}`)
