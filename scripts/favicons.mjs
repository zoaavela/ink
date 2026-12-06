/* Génère les favicons de public/ : node scripts/favicons.mjs */
import { writeFileSync } from 'node:fs'
import { encodePng } from './png.mjs'

const BG = [29, 26, 27]
const DOT = [119, 43, 61]

function icon(size) {
  const rgb = new Uint8Array(size * size * 3)
  const c = size / 2
  const r = size * 0.3
  const samples = 4
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let inside = 0
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const dx = x + (sx + 0.5) / samples - c
          const dy = y + (sy + 0.5) / samples - c
          if (dx * dx + dy * dy <= r * r) inside++
        }
      }
      const k = inside / (samples * samples)
      for (let i = 0; i < 3; i++)
        rgb[(y * size + x) * 3 + i] = Math.round(BG[i] + (DOT[i] - BG[i]) * k)
    }
  }
  return encodePng(size, size, rgb)
}

const png32 = icon(32)
writeFileSync('public/favicon-32.png', png32)
writeFileSync('public/apple-touch-icon.png', icon(180))
writeFileSync('public/icon-192.png', icon(192))
writeFileSync('public/icon-512.png', icon(512))

// favicon.ico contenant le PNG 32 x 32
const header = Buffer.alloc(22)
header.writeUInt16LE(0, 0)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(1, 4)
header[6] = 32
header[7] = 32
header.writeUInt16LE(1, 10)
header.writeUInt16LE(32, 12)
header.writeUInt32LE(png32.length, 14)
header.writeUInt32LE(22, 18)
writeFileSync('public/favicon.ico', Buffer.concat([header, png32]))

writeFileSync(
  'public/favicon.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#1d1a1b"/><circle cx="16" cy="16" r="9.6" fill="#772b3d"/></svg>\n`,
)
