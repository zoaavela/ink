import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { defineConfig, type Plugin } from 'vite'

/** En développement, génère à la demande les images de texture que le build écrit dans dist/img. */
function inkImages(): Plugin {
  return {
    name: 'ink-images',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/img', (req, res, next) => {
        const match = req.url?.match(/^\/([a-z0-9-]+)-(\d+)\.webp/)
        if (!match) return next()
        void (async () => {
          const { projects } = await server.ssrLoadModule('/src/data/projects.ts')
          const { gameTexture } = await server.ssrLoadModule('/src/data/game.ts')
          const { DUOS } = await server.ssrLoadModule('/src/lib/ink/palettes.ts')
          const project = [...projects, gameTexture].find(
            (p: { slug: string }) => p.slug === match[1],
          )
          if (!project) return next()
          const url = pathToFileURL(resolve('scripts/ink-images.mjs')).href
          const { inkWebp } = await import(url)
          res.setHeader('Content-Type', 'image/webp')
          res.end(await inkWebp(project, DUOS[project.duo as string], Number(match[2])))
        })()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), inkImages()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
