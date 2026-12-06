/*
 * Texture de bruit 256 x 256 tuilable, lue par le shader à la place des fbm calculés.
 * Canaux : R et G = deux bruits fractals à 6 octaves, B = bruit fractal lisse à 3 octaves,
 * A = bruit blanc (lu aux centres de texels pour tirer un hasard par cellule).
 * Une maille de base fait 32 texels et la texture couvre 8 mailles : 1 unité du shader
 * = 1 maille. Le fichier src/assets/ink-noise.bin est produit par scripts/noise.mjs.
 */
export const NOISE_SIZE = 256
const CELL = 32
const PERIOD = NOISE_SIZE / CELL

function prng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Bruit de valeurs périodique : `cells` mailles par tuile. */
function makeLattice(cells, rand) {
  const values = new Float32Array(cells * cells)
  for (let i = 0; i < values.length; i++) values[i] = rand()
  return (x, y) => {
    const ix = Math.floor(x)
    const iy = Math.floor(y)
    let fx = x - ix
    let fy = y - iy
    fx = fx * fx * (3 - 2 * fx)
    fy = fy * fy * (3 - 2 * fy)
    const x0 = ((ix % cells) + cells) % cells
    const y0 = ((iy % cells) + cells) % cells
    const x1 = (x0 + 1) % cells
    const y1 = (y0 + 1) % cells
    const a = values[y0 * cells + x0]
    const b = values[y0 * cells + x1]
    const c = values[y1 * cells + x0]
    const d = values[y1 * cells + x1]
    return a + (b - a) * fx + (c + (d - c) * fx - (a + (b - a) * fx)) * fy
  }
}

function makeFbm(octaves, seed) {
  const rand = prng(seed)
  const layers = []
  for (let o = 0; o < octaves; o++) {
    const cells = PERIOD * 2 ** o
    layers.push({ cells, noise: makeLattice(cells, rand), ox: rand() * cells, oy: rand() * cells })
  }
  const norm = 1 / (1 - 0.5 ** octaves) / 2
  return (tx, ty) => {
    let v = 0
    let amp = 0.5
    for (const { cells, noise, ox, oy } of layers) {
      const f = cells / PERIOD / CELL
      v += amp * noise(tx * f + ox, ty * f + oy)
      amp *= 0.5
    }
    return v * norm * 2
  }
}

const byte = (v) => Math.max(0, Math.min(255, Math.round(v * 255)))

/** Renvoie les 256 x 256 x 4 octets de la texture, ligne 0 d'abord. */
export function bakeNoise() {
  const r = makeFbm(6, 11)
  const g = makeFbm(6, 23)
  const b = makeFbm(3, 37)
  const white = prng(59)
  const out = new Uint8Array(NOISE_SIZE * NOISE_SIZE * 4)
  for (let y = 0; y < NOISE_SIZE; y++) {
    for (let x = 0; x < NOISE_SIZE; x++) {
      const i = (y * NOISE_SIZE + x) * 4
      out[i] = byte(r(x, y))
      out[i + 1] = byte(g(x, y))
      out[i + 2] = byte(b(x, y))
      out[i + 3] = byte(white())
    }
  }
  return out
}
