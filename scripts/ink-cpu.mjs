/*
 * Port JavaScript du shader (src/lib/ink/shader.ts) pour produire les images de
 * partage au build, sans navigateur. Même formules, temps figé à 0. Le grain et la poussière, en surcouche CSS sur le site,
 * sont ajoutés ici directement à l'image.
 * Les résultats de sin() diffèrent légèrement entre processeur et carte
 * graphique : la composition est la même, pas le détail du bruit.
 * Toute modification du shader doit être reportée ici.
 */

const fract = (x) => x - Math.floor(x)
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const mix = (a, b, t) => a + (b - a) * t
const step = (edge, x) => (x < edge ? 0 : 1)
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const len = (x, y) => Math.hypot(x, y)

/* Hash sans sinus (Dave Hoskins), identique à celui du shader. */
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

function n(x, y) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  let fx = x - ix
  let fy = y - iy
  fx = fx * fx * (3 - 2 * fx)
  fy = fy * fy * (3 - 2 * fy)
  return mix(mix(h(ix, iy), h(ix + 1, iy), fx), mix(h(ix, iy + 1), h(ix + 1, iy + 1), fx), fy)
}

function octaves(x, y, count) {
  let v = 0
  let a = 0.5
  for (let i = 0; i < count; i++) {
    v += a * n(x, y)
    x = x * 2.03 + 1.7
    y = y * 2.03 + 9.2
    a *= 0.5
  }
  return v
}
const fb = (x, y) => octaves(x, y, 6)
const fc = (x, y) => octaves(x, y, 3) * 1.14

/** Équivalent de rot(a) * v dans le shader. */
const rotate = (a, x, y) => {
  const c = Math.cos(a)
  const s = Math.sin(a)
  return [c * x + s * y, -s * x + c * y]
}

function taches(px, py, s) {
  const qx = fb(px + s, py + s)
  const qy = fb(px + s + 5.2, py + s + 5.2)
  const f = fb(px * 1.1 + qx * 1.6, py * 1.1 + qy * 1.6)
  return smoothstep(0.47, 0.6, f) + smoothstep(0.62, 0.75, f) * 0.6
}

function marbrures(px, py, s) {
  const qx = fc(px * 0.7 + s, py * 0.7 + s)
  const qy = fc(px * 0.7 + s + 5.2, py * 0.7 + s + 5.2)
  const f = fc(px * 0.85 + qx * 2.4, py * 0.85 + qy * 2.4)
  const b = Math.sin(f * 17 + qx * 2) * 0.5 + 0.5
  return smoothstep(0.08, 0.92, b) * 0.95 + smoothstep(0.8, 1, b) * 0.25
}

function pelage(px, py, s) {
  const wx = px + (fc(px * 0.8 + s, py * 0.8 + s) - 0.5) * 1.1
  const wy = py + (fc(px * 0.8 + s + 5.2, py * 0.8 + s + 5.2) - 0.5) * 1.1
  const m = fc(px * 0.7 + s + 9, py * 0.7 + s + 9)
  const ang = 0.5 + fc(px * 0.45 + s * 1.7, py * 0.45 + s * 1.7) * 1.3
  const [rx, ry] = rotate(ang, wx, wy)
  const ux = rx * 6
  const uy = ry * 12
  const cx = Math.floor(ux)
  const cy = Math.floor(uy)
  const fx = fract(ux) - 0.5 - (h(cx + s, cy + s) - 0.5) * 0.36
  const fy = fract(uy) - 0.5 - (h(cx + s + 7.3, cy + s + 7.3) - 0.5) * 0.36
  const rad = Math.max(
    (0.1 + 0.22 * h(cx + 3.1, cy + 3.1)) * smoothstep(0.2, 0.62, m) * 1.25,
    0.001,
  )
  const dots = 1 - smoothstep(rad * 0.55, rad, len(fx, fy))
  const ex = px - 1.4 - Math.sin(s) * 0.4
  const ey = py - 1.5 - Math.cos(s * 1.3) * 0.4
  const st = smoothstep(
    0.68,
    0.95,
    Math.sin(Math.atan2(ey, ex + 0.0001) * 26 + 3 * n(ex * 3, ey * 3)) * 0.5 + 0.5,
  )
  const body = smoothstep(0.35, 0.8, m)
  return clamp(dots * 1.1 + st * 0.3 * body * (1 - dots) + 0.22 * body, 0, 1.25)
}

function spirale(px, py, s) {
  const ex = px - (1.25 + Math.sin(s) * 0.25)
  const ey = py - (1.3 + Math.cos(s * 1.7) * 0.25)
  const rr = len(ex, ey)
  const a = Math.atan2(ey, ex + 0.0001)
  const ph = a * 2 + Math.log(rr + 0.08) * 3.4 + fc(px * 0.9 + s, py * 0.9 + s) * 2.6
  const band = smoothstep(0.1, 0.9, Math.sin(ph) * 0.5 + 0.5)
  const dens = band * (1 - smoothstep(0.5, 3, rr))
  const stip = step(h(Math.floor(px * 72) + s, Math.floor(py * 72) + s), dens)
  return stip * 0.95 + dens * dens * 0.3
}

function fleur(px, py, s) {
  let ex = px - (1.25 + Math.cos(s * 1.3) * 0.3)
  let ey = py - (1.3 + Math.sin(s) * 0.3)
  ex += (fc(px * 1.3 + s, py * 1.3 + s) - 0.5) * 0.28
  ey += (fc(px * 1.3 + s + 3.7, py * 1.3 + s + 3.7) - 0.5) * 0.28
  const rr = len(ex, ey)
  const a = Math.atan2(ey, ex + 0.0001)
  const R1 =
    0.95 * (0.3 + 0.7 * Math.pow(Math.abs(Math.cos(a * 3.5 + s)), 0.75)) +
    0.06 * Math.sin(a * 5 + s * 3)
  const R2 = 0.55 * (0.3 + 0.7 * Math.pow(Math.abs(Math.cos(a * 2.5 + s * 2 + 1)), 0.8))
  const o1 = 1 - smoothstep(R1 - 0.14, R1 + 0.16, rr)
  const o2 = 1 - smoothstep(R2 - 0.1, R2 + 0.12, rr)
  let v =
    o1 * (0.32 + 0.38 * (1 - clamp(rr / R1, 0, 1))) +
    o2 * 0.4 +
    (1 - smoothstep(0, 0.17, rr)) * 0.45
  v *= 0.88 + 0.12 * Math.sin(a * 14 + fc(ex * 2, ey * 2) * 6)
  const pr =
    Math.exp(-Math.max(rr - R1 * 0.85, 0) * 2.8) *
    (0.35 + 0.9 * fc(px * 1.7 + s + 2, py * 1.7 + s + 2)) *
    smoothstep(R1 * 0.8, R1 * 1.1, rr)
  const sp = step(1 - pr * 0.2, h(Math.floor(px * 90) + s * 3, Math.floor(py * 90) + s * 3))
  const gx = px * 36
  const gy = py * 36
  const gcx = Math.floor(gx)
  const gcy = Math.floor(gy)
  const lx = fract(gx) - 0.5 - (h(gcx + 1.1, gcy + 1.1) - 0.5) * 0.4
  const ly = fract(gy) - 0.5 - (h(gcx + 2.2, gcy + 2.2) - 0.5) * 0.4
  const big =
    step(1 - pr * 0.1, h(gcx + s + 5.1, gcy + s + 5.1)) * (1 - smoothstep(0.1, 0.22, len(lx, ly)))
  return clamp(v, 0, 1.1) + sp * 0.9 + big
}

function cellule(wx, wy, s) {
  const ix = Math.floor(wx)
  const iy = Math.floor(wy)
  const fx = wx - ix
  const fy = wy - iy
  let d1 = 9
  let d2 = 9
  for (let y = -1; y <= 1; y++) {
    for (let x = -1; x <= 1; x++) {
      const ox = 0.5 + 0.42 * Math.sin(6.2832 * h(ix + x + s, iy + y + s))
      const oy = 0.5 + 0.42 * Math.sin(6.2832 * h(ix + x + s + 7.7, iy + y + s + 7.7))
      const dx = x + ox - fx
      const dy = y + oy - fy
      const d = dx * dx + dy * dy
      if (d < d1) {
        d2 = d1
        d1 = d
      } else if (d < d2) d2 = d
    }
  }
  const c1 = Math.sqrt(d1)
  const c2 = Math.sqrt(d2)
  return (1 - smoothstep(0.1, 0.8, c1)) * 0.55 + (1 - smoothstep(0, 0.3, c2 - c1)) * 0.45
}

function cellules(px, py, s) {
  const qx = fc(px * 0.9 + s, py * 0.9 + s)
  const qy = fc(px * 0.9 + s + 5.2, py * 0.9 + s + 5.2)
  const wx = px * 1.9 + qx * 1.2
  const wy = py * 1.9 + qy * 1.2
  const [rx, ry] = rotate(0.9, wx, wy)
  return clamp(
    cellule(wx, wy, s) * 0.75 + cellule(rx * 0.62 + 4.3, ry * 0.62 + 4.3, s + 11) * 0.6,
    0,
    1.2,
  )
}

const MODES = [taches, marbrures, pelage, spirale, fleur, cellules]

/** Rend un motif en RGB (3 octets par pixel, première ligne en haut). */
export function renderInk({ seed, mode }, duo, width, height, scale = 0.6) {
  const out = new Uint8Array(width * height * 3)
  const fn = MODES[mode]
  const grain = mode === 5 ? 0.17 : 0.09
  // Même densité que le site : 2,6 unités pour 880 px à l'écran. `scale` = pixels de l'image par pixel d'écran.
  const units = 2.6 / (880 * scale)
  for (let row = 0; row < height; row++) {
    const fy = height - 1 - row + 0.5
    for (let x = 0; x < width; x++) {
      const fx = x + 0.5
      const v = fn((fx - width / 2) * units + 1.25, (fy - height / 2) * units + 1.3, seed)
      const k = clamp(v, 0, 1)
      const k2 = clamp(v - 0.85, 0, 1) * 1.4
      const g = (h(fx, fy) - 0.5) * grain
      const dust = step(0.985, h(Math.floor(fx / 2) + 3, Math.floor(fy / 2) + 3)) * 0.6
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
