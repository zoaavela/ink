/*
 * Images fixes de texture pour téléphone : 4:3, WebP, générées avec le port du shader.
 * Chaque image montre le même morceau de motif (400 x 300 px d'écran) à sa propre définition.
 */
import sharp from 'sharp'
import { renderInk } from './ink-cpu.mjs'

export const IMAGE_WIDTHS = [480, 960]
const CROP_WIDTH = 400

export async function inkWebp(project, duo, width) {
  const height = Math.round((width * 3) / 4)
  const rgb = renderInk(project, duo, width, height, width / CROP_WIDTH)
  return sharp(Buffer.from(rgb.buffer, rgb.byteOffset, rgb.byteLength), {
    raw: { width, height, channels: 3 },
  })
    .webp({ quality: 80 })
    .toBuffer()
}
