import { DUOS, type InkSpec } from './palettes'
import { FRAGMENT, VERTEX } from './shader'

const SLOTS = 2
const TRANSITION_SECONDS = 0.6
const RENDER_SCALE = 0.6
const MAX_WIDTH = 1280
/** Hauteur d'écran (px CSS) qui correspond à 2,6 unités de bruit : la référence ordinateur. */
const REFERENCE_HEIGHT = 880
const NOISE_UNITS = 2.6
const MAX_PIXELS = 600_000

interface Layer {
  spec: InkSpec
  start: number
  weight: number
}

const same = (a: InkSpec, b: InkSpec) => a.seed === b.seed && a.mode === b.mode && a.duo === b.duo
const smooth = (x: number) => x * x * (3 - 2 * x)

export interface InkRenderer {
  setTarget(spec: InkSpec, immediate: boolean): void
  resize(cssWidth: number, cssHeight: number): void
  /** Avance les transitions de `dt` secondes puis dessine l'image au temps `time`. */
  frame(time: number, dt: number): void
  readonly animating: boolean
  dispose(): void
}

const COMPLETION_STATUS_KHR = 0x91b1
const COMPILE_TIMEOUT_MS = 8000

/**
 * Compile le shader sans bloquer le fil principal quand KHR_parallel_shader_compile
 * est disponible. Renvoie null si WebGL est absent ou si la compilation échoue.
 */
export async function createInkRenderer(
  canvas: HTMLCanvasElement,
  initial: InkSpec,
): Promise<InkRenderer | null> {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false })
  if (!gl) return null

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    return shader
  }
  const vs = compile(gl.VERTEX_SHADER, VERTEX)
  const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT)
  const program = gl.createProgram()
  if (!vs || !fs || !program) return null
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)

  if (gl.getExtension('KHR_parallel_shader_compile')) {
    const deadline = performance.now() + COMPILE_TIMEOUT_MS
    await new Promise<void>((resolve) => {
      const poll = () => {
        if (
          gl.getProgramParameter(program, COMPLETION_STATUS_KHR) ||
          performance.now() > deadline
        ) {
          resolve()
        } else requestAnimationFrame(poll)
      }
      poll()
    })
  }
  if (gl.isContextLost() || !gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const attribute = gl.getAttribLocation(program, 'a')
  gl.enableVertexAttribArray(attribute)
  gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0)

  const loc = (name: string) => gl.getUniformLocation(program, name)
  const uniforms = {
    r: loc('r'),
    t: loc('t'),
    k: loc('k'),
    S: loc('S[0]'),
    M: loc('M[0]'),
    W: loc('W[0]'),
    L: loc('L[0]'),
    Mi: loc('Mi[0]'),
    D: loc('D[0]'),
  }

  let layers: Layer[] = [{ spec: initial, start: 1, weight: 1 }]
  let progress = 1
  let width = 1
  let height = 1
  let unitsPerPixel = 1

  const advance = (dt: number) => {
    if (progress >= 1) return
    progress = Math.min(1, progress + dt / TRANSITION_SECONDS)
    const e = smooth(progress)
    const target = layers[layers.length - 1]
    if (!target) return
    for (const layer of layers) {
      layer.weight = layer === target ? e : layer.start * (1 - e)
    }
    if (progress >= 1) {
      target.weight = 1
      layers = [target]
    }
  }

  return {
    get animating() {
      return progress < 1
    },

    setTarget(spec, immediate) {
      const current = layers[layers.length - 1]
      if (current && same(current.spec, spec)) return
      if (immediate) {
        layers = [{ spec, start: 1, weight: 1 }]
        progress = 1
        return
      }
      // Les poids actuels deviennent le point de départ : aucune coupure si l'on
      // change de projet au milieu d'une transition.
      const kept = [...layers]
      while (kept.length >= SLOTS) {
        let smallest = 0
        kept.forEach((l, i) => {
          if (l.weight < (kept[smallest]?.weight ?? 1)) smallest = i
        })
        kept.splice(smallest, 1)
      }
      const total = kept.reduce((sum, l) => sum + l.weight, 0) || 1
      for (const layer of kept) layer.start = layer.weight / total
      layers = [...kept, { spec, start: 0, weight: 0 }]
      progress = 0
    },

    resize(cssWidth, cssHeight) {
      let w = cssWidth * RENDER_SCALE
      let h = cssHeight * RENDER_SCALE
      if (w > MAX_WIDTH) {
        h *= MAX_WIDTH / w
        w = MAX_WIDTH
      }
      const over = (w * h) / MAX_PIXELS
      if (over > 1) {
        w /= Math.sqrt(over)
        h /= Math.sqrt(over)
      }
      width = Math.max(1, Math.round(w))
      height = Math.max(1, Math.round(h))
      unitsPerPixel = NOISE_UNITS / (REFERENCE_HEIGHT * (width / cssWidth))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
    },

    frame(time, dt) {
      advance(dt)
      const seeds = new Float32Array(SLOTS)
      const modes = new Float32Array(SLOTS)
      const weights = new Float32Array(SLOTS)
      const light = new Float32Array(SLOTS * 3)
      const mid = new Float32Array(SLOTS * 3)
      const deep = new Float32Array(SLOTS * 3)
      layers.slice(0, SLOTS).forEach((layer, i) => {
        const duo = DUOS[layer.spec.duo]
        seeds[i] = layer.spec.seed
        modes[i] = layer.spec.mode
        weights[i] = layer.weight
        light.set(duo.light, i * 3)
        mid.set(duo.mid, i * 3)
        deep.set(duo.deep, i * 3)
      })
      gl.viewport(0, 0, width, height)
      gl.uniform2f(uniforms.r, width, height)
      gl.uniform1f(uniforms.t, time)
      gl.uniform1f(uniforms.k, unitsPerPixel)
      gl.uniform1fv(uniforms.S, seeds)
      gl.uniform1fv(uniforms.M, modes)
      gl.uniform1fv(uniforms.W, weights)
      gl.uniform3fv(uniforms.L, light)
      gl.uniform3fv(uniforms.Mi, mid)
      gl.uniform3fv(uniforms.D, deep)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },

    dispose() {
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    },
  }
}
