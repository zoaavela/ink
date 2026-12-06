/*
 * Port JavaScript du shader (src/lib/ink/shader.ts) pour produire les images de
 * partage, les textures fixes et les aperçus au build, sans navigateur. Mêmes formules,
 * même texture de bruit (scripts/ink-noise.mjs), temps figé à 0. Le grain et la
 * poussière, en surcouche CSS sur le site, sont ajoutés ici directement à l'image.
 * Toute modification du shader doit être reportée ici.
 */
import { NOISE_SIZE, bakeNoise } from './ink-noise.mjs'

const noise = bakeNoise()

const fract = (x) => x - Math.floor(x)
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const mix = (a, b, t) => a + (b - a) * t
const step = (edge, x) => (x < edge ? 0 : 1)
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const len = (x, y) => Math.hypot(x, y)

/* Hash sans sinus (Dave Hoskins), utilisé seulement pour le grain et la poussière. */
const h = (x, y) => {
  let a = fract(x * 0.1031)
  let b = fract(y * 0.1031)
  let c = a
  const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33)
  a += d
  b += d
  c += d
  return fract((a + b) * c)
}

const wrap = (i) => ((i % NOISE_SIZE) + NOISE_SIZE) % NOISE_SIZE

/** texture2D(N, uv) : filtrage bilinéaire, répétition. Renvoie [R, G, B, A] entre 0 et 1. */
function tex(u, v) {
  const x = u * NOISE_SIZE - 0.5
  const y = v * NOISE_SIZE - 0.5
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const fx = x - x0
  const fy = y - y0
  const xa = wrap(x0)
  const xb = wrap(x0 + 1)
  const ya = wrap(y0)
  const yb = wrap(y0 + 1)
  const out = [0, 0, 0, 0]
  for (let c = 0; c < 4; c++) {
    const a = noise[(ya * NOISE_SIZE + xa) * 4 + c]
    const b = noise[(ya * NOISE_SIZE + xb) * 4 + c]
    const d = noise[(yb * NOISE_SIZE + xa) * 4 + c]
    const e = noise[(yb * NOISE_SIZE + xb) * 4 + c]
    out[c] = mix(mix(a, b, fx), mix(d, e, fx), fy) / 255
  }
  return out
}

/** T(p) du shader. */
const T = (px, py) => tex(px * 0.125, py * 0.125)
/** H(c) du shader : bruit blanc au centre du texel (valeurs entières). */
const H = (cx, cy) => noise[(wrap(cy) * NOISE_SIZE + wrap(cx)) * 4 + 3] / 255

/** Équivalent de rot(a) * v dans le shader. */
const rotate = (a, x, y) => {
  const c = Math.cos(a)
  const s = Math.sin(a)
  return [c * x + s * y, -s * x + c * y]
}

function taches(px, py, s, gx, gy) {
  const q = T(px + s, py + s)
  const f =
    T(px * 1.1 + q[0] * 1.6 + 3.7, py * 1.1 + q[1] * 1.6 + 3.7)[0] + (H(gx, gy) - 0.5) * 0.008
  return smoothstep(0.51, 0.64, f) + smoothstep(0.66, 0.79, f) * 0.6
}

function marbrures(px, py, s) {
  const qx = T(px * 0.7 + s, py * 0.7 + s)[2]
  const qy = T(px * 0.7 + s + 5.2, py * 0.7 + s + 5.2)[2]
  const f = T(px * 0.85 + qx * 2.4, py * 0.85 + qy * 2.4)[2]
  const b = Math.sin(f * 27 + qx * 3) * 0.5 + 0.5
  return smoothstep(0.08, 0.92, b) * 0.95 + smoothstep(0.8, 1, b) * 0.25
}

function pelage(px, py, s) {
  const a = T(px * 0.8 + s, py * 0.8 + s)
  const wx = px + (a[2] - 0.5) * 1.1
  const wy = py + (a[0] - 0.5) * 1.1
  const m = T(px * 0.7 + s + 9, py * 0.7 + s + 9)[2]
  const [rx, ry] = rotate(0.5 + m * 1.3, wx, wy)
  const ux = rx * 6
  const uy = ry * 12
  const cx = Math.floor(ux)
  const cy = Math.floor(uy)
  const sf = Math.floor(s * 7)
  const w1 = H(cx + sf, cy + sf)
  const w2 = H(cx + sf + 37, cy + sf + 17)
  const fx = fract(ux) - 0.5 - (w1 - 0.5) * 0.36
  const fy = fract(uy) - 0.5 - (w2 - 0.5) * 0.36
  const rad = Math.max(
    (0.1 + 0.22 * fract(w1 * 13.7 + w2 * 7.3)) * smoothstep(0.2, 0.62, m) * 1.25,
    0.001,
  )
  const dots = 1 - smoothstep(rad * 0.55, rad, len(fx, fy))
  const ex = px - 1.4 - Math.sin(s) * 0.4
  const ey = py - 1.5 - Math.cos(s * 1.3) * 0.4
  const st = smoothstep(
    0.68,
    0.95,
    Math.sin(Math.atan2(ey, ex + 0.0001) * 26 + 3 * a[2]) * 0.5 + 0.5,
  )
  const body = smoothstep(0.35, 0.8, m)
  return clamp(dots * 1.1 + st * 0.3 * body * (1 - dots) + 0.22 * body, 0, 1.25)
}

function spirale(px, py, s) {
  const ex = px - (1.25 + Math.sin(s) * 0.25)
  const ey = py - (1.3 + Math.cos(s * 1.7) * 0.25)
  const rr = len(ex, ey)
  const a = Math.atan2(ey, ex + 0.0001)
  const ph = a * 2 + Math.log(rr + 0.08) * 3.4 + T(px * 0.9 + s, py * 0.9 + s)[2] * 2.6
  const band = smoothstep(0.1, 0.9, Math.sin(ph) * 0.5 + 0.5)
  const dens = band * (1 - smoothstep(0.5, 3, rr))
  const sf = Math.floor(s * 13)
  const stip = step(H(Math.floor(px * 72) + sf, Math.floor(py * 72) + sf), dens)
  return stip * 0.95 + dens * dens * 0.3
}

function fleur(px, py, s) {
  let ex = px - (1.25 + Math.cos(s * 1.3) * 0.3)
  let ey = py - (1.3 + Math.sin(s) * 0.3)
  const a = T(px * 1.3 + s, py * 1.3 + s)
  ex += (a[2] - 0.5) * 0.28
  ey += (T(px * 1.3 + s + 3.7, py * 1.3 + s + 3.7)[2] - 0.5) * 0.28
  const rr = len(ex, ey)
  const ang = Math.atan2(ey, ex + 0.0001)
  const R1 =
    0.95 * (0.3 + 0.7 * Math.pow(Math.abs(Math.cos(ang * 3.5 + s)), 0.75)) +
    0.06 * Math.sin(ang * 5 + s * 3)
  const R2 = 0.55 * (0.3 + 0.7 * Math.pow(Math.abs(Math.cos(ang * 2.5 + s * 2 + 1)), 0.8))
  const o1 = 1 - smoothstep(R1 - 0.14, R1 + 0.16, rr)
  const o2 = 1 - smoothstep(R2 - 0.1, R2 + 0.12, rr)
  let v =
    o1 * (0.32 + 0.38 * (1 - clamp(rr / R1, 0, 1))) +
    o2 * 0.4 +
    (1 - smoothstep(0, 0.17, rr)) * 0.45
  v *= 0.88 + 0.12 * Math.sin(ang * 14 + a[2] * 6)
  const pr =
    Math.exp(-Math.max(rr - R1 * 0.85, 0) * 2.8) *
    (0.35 + 0.9 * a[2]) *
    smoothstep(R1 * 0.8, R1 * 1.1, rr)
  const s3 = Math.floor(s * 3)
  const sp = step(1 - pr * 0.2, H(Math.floor(px * 90) + s3, Math.floor(py * 90) + s3))
  const gx = px * 36
  const gy = py * 36
  const s5 = Math.floor(s * 5)
  const hb = H(Math.floor(gx) + s5, Math.floor(gy) + s5)
  const lx = fract(gx) - 0.5 - (fract(hb * 17.3) - 0.5) * 0.4
  const ly = fract(gy) - 0.5 - (fract(hb * 91.7) - 0.5) * 0.4
  const big = step(1 - pr * 0.1, hb) * (1 - smoothstep(0.1, 0.22, len(lx, ly)))
  return clamp(v, 0, 1.1) + sp * 0.9 + big
}

function cellules(px, py, s) {
  const q = T(px * 0.9 + s, py * 0.9 + s)
  const wx = px * 3.4 + q[2] * 1.6
  const wy = py * 3.4 + q[0] * 1.6
  const a = T(wx, wy)[0]
  const [rx, ry] = rotate(0.9, wx, wy)
  const b = T(rx * 0.62 + 4.3, ry * 0.62 + 4.3)[1]
  const la = smoothstep(0.42, 0.58, a) * 0.45 + (1 - smoothstep(0, 0.05, Math.abs(a - 0.5))) * 0.5
  const lb = smoothstep(0.42, 0.58, b) * 0.35 + (1 - smoothstep(0, 0.05, Math.abs(b - 0.5))) * 0.45
  return clamp(la * 0.8 + lb * 0.7, 0, 1.2)
}

const MODES = [taches, marbrures, pelage, spirale, fleur, cellules]

/**
 * Rend un motif en RGB (3 octets par pixel, première ligne en haut).
 * `scale` : pixels de l'image par pixel d'écran. `grain` : intensité du grain et de la poussière.
 */
export function renderInk({ seed, mode }, duo, width, height, scale = 0.6, grain = 1) {
  const out = new Uint8Array(width * height * 3)
  const fn = MODES[mode]
  const amount = (mode === 5 ? 0.17 : 0.09) * grain
  // Même densité que le site : 2,6 unités pour 880 px à l'écran.
  const units = 2.6 / (880 * scale)
  for (let row = 0; row < height; row++) {
    const fy = height - 1 - row + 0.5
    for (let x = 0; x < width; x++) {
      const fx = x + 0.5
      const v = fn(
        (fx - width / 2) * units + 1.25,
        (fy - height / 2) * units + 1.3,
        seed,
        Math.floor(fx),
        Math.floor(fy),
      )
      const k = clamp(v, 0, 1)
      const k2 = clamp(v - 0.85, 0, 1) * 1.4
      const g = (h(fx, fy) - 0.5) * amount
      const dust = step(0.985, h(Math.floor(fx / 2) + 3, Math.floor(fy / 2) + 3)) * 0.6 * grain
      for (let i = 0; i < 3; i++) {
        let c = mix(duo.light[i], duo.mid[i], k)
        c = mix(c, duo.deep[i], k2) + g
        c = mix(c, c * 0.78, dust)
        out[(row * width + x) * 3 + i] = Math.round(clamp(c, 0, 1) * 255)
      }
    }
  }
  return out
}

/** Agrandit chaque pixel `factor` fois (image de partage à partir d'un rendu réduit). */
export function upscale(rgb, width, height, factor) {
  const w = width * factor
  const out = new Uint8Array(w * height * factor * 3)
  for (let y = 0; y < height * factor; y++) {
    for (let x = 0; x < w; x++) {
      const s = (Math.floor(y / factor) * width + Math.floor(x / factor)) * 3
      const d = (y * w + x) * 3
      out[d] = rgb[s]
      out[d + 1] = rgb[s + 1]
      out[d + 2] = rgb[s + 2]
    }
  }
  return out
}
