/*
 * Images fixes de texture : 4:3, WebP, générées avec le port du shader.
 * Chaque image montre le même morceau de motif (400 x 300 px d'écran) à sa propre définition.
 * Elles pèsent moins de 80 ko : la qualité baisse jusqu'à passer sous cette limite.
 */
import sharp from 'sharp'
import { renderInk } from './ink-cpu.mjs'

export const IMAGE_WIDTHS = [480, 960]
export const MAX_IMAGE_BYTES = 80_000
const TARGET_BYTES = 78_000
const CROP_WIDTH = 400
/** Grain réduit : le grain fin est ajouté par la surcouche CSS quand le canvas apparaît. */
const STILL_GRAIN = 0.3

export async function inkWebp(project, duo, width) {
  const height = Math.round((width * 3) / 4)
  const rgb = renderInk(project, duo, width, height, width / CROP_WIDTH, STILL_GRAIN)
  const raw = { raw: { width, height, channels: 3 } }
  const source = Buffer.from(rgb.buffer, rgb.byteOffset, rgb.byteLength)
  let best = null
  for (let quality = 82; quality >= 30; quality -= 6) {
    best = await sharp(source, raw).webp({ quality }).toBuffer()
    if (best.length <= TARGET_BYTES) break
  }
  return best
}

/** Aperçu de 24 px de large, en data URI, pour le flou instantané. */
export async function inkPreview(project, duo) {
  const width = 96
  const height = 72
  const rgb = renderInk(project, duo, width, height, width / CROP_WIDTH, 0)
  const buffer = await sharp(Buffer.from(rgb.buffer, rgb.byteOffset, rgb.byteLength), {
    raw: { width, height, channels: 3 },
  })
    .resize(24, 18, { kernel: 'lanczos3' })
    .webp({ quality: 70 })
    .toBuffer()
  return `data:image/webp;base64,${buffer.toString('base64')}`
}
