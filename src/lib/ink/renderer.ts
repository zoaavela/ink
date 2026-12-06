import { mark } from '../perf'
import { DUOS, type InkSpec } from './palettes'
import { VERTEX, fragmentFor } from './shader'

const SLOTS = 2
const TRANSITION_SECONDS = 0.6
const RENDER_SCALE = 0.5
const MAX_WIDTH = 1280
const MAX_PIXELS = 600_000
/** Hauteur d'écran (px CSS) qui correspond à 2,6 unités de bruit : la référence ordinateur. */
const REFERENCE_HEIGHT = 880
const NOISE_UNITS = 2.6
const NOISE_SIZE = 256
const COMPLETION_STATUS_KHR = 0x91b1
const COMPILE_TIMEOUT_MS = 8000

interface Layer {
  spec: InkSpec
  start: number
  weight: number
}

interface Program {
  program: WebGLProgram
  fragment: WebGLShader
  r: WebGLUniformLocation | null
  t: WebGLUniformLocation | null
  k: WebGLUniformLocation | null
  S: WebGLUniformLocation | null
  A: WebGLUniformLocation | null
  L: WebGLUniformLocation | null
  Mi: WebGLUniformLocation | null
  D: WebGLUniformLocation | null
}

const same = (a: InkSpec, b: InkSpec) => a.seed === b.seed && a.mode === b.mode && a.duo === b.duo
const smooth = (x: number) => x * x * (3 - 2 * x)

export interface InkRenderer {
  /** Change de projet. Le programme du motif est compilé à la demande si besoin. */
  setTarget(spec: InkSpec, immediate: boolean): void
  resize(cssWidth: number, cssHeight: number): void
  /** Avance les transitions de `dt` secondes puis dessine l'image au temps `time`. */
  frame(time: number, dt: number): void
  readonly animating: boolean
  dispose(): void
}

/**
 * Prépare WebGL : texture de bruit, puis programme du seul motif demandé. Les autres
 * motifs ne sont compilés que lorsqu'on en a besoin. Renvoie null si WebGL est absent
 * ou si la compilation échoue.
 */
export async function createInkRenderer(
  canvas: HTMLCanvasElement,
  initial: InkSpec,
  noise: Uint8Array,
): Promise<InkRenderer | null> {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false })
  if (!gl) return null
  const parallel = gl.getExtension('KHR_parallel_shader_compile') !== null

  const vertex = gl.createShader(gl.VERTEX_SHADER)
  const buffer = gl.createBuffer()
  const texture = gl.createTexture()
  if (!vertex || !buffer || !texture) return null
  gl.shaderSource(vertex, VERTEX)
  gl.compileShader(vertex)

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    NOISE_SIZE,
    NOISE_SIZE,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    noise,
  )
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

  const compiled = new Map<number, Program>()
  const compiling = new Map<number, Promise<Program | null>>()
  let disposed = false

  const compileMode = (mode: number): Promise<Program | null> => {
    const known = compiling.get(mode)
    if (known) return known
    const job = (async (): Promise<Program | null> => {
      const fragment = gl.createShader(gl.FRAGMENT_SHADER)
      const program = gl.createProgram()
      if (!fragment || !program) return null
      gl.shaderSource(fragment, fragmentFor(mode))
      gl.compileShader(fragment)
      gl.attachShader(program, vertex)
      gl.attachShader(program, fragment)
      gl.bindAttribLocation(program, 0, 'a')
      gl.linkProgram(program)
      if (parallel) {
        const deadline = performance.now() + COMPILE_TIMEOUT_MS
        await new Promise<void>((resolve) => {
          const poll = () => {
            if (
              disposed ||
              gl.getProgramParameter(program, COMPLETION_STATUS_KHR) ||
              performance.now() > deadline
            ) {
              resolve()
            } else requestAnimationFrame(poll)
          }
          poll()
        })
      }
      if (disposed || gl.isContextLost() || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
        return null
      }
      const loc = (name: string) => gl.getUniformLocation(program, name)
      const result: Program = {
        program,
        fragment,
        r: loc('r'),
        t: loc('t'),
        k: loc('k'),
        S: loc('S'),
        A: loc('A'),
        L: loc('L'),
        Mi: loc('Mi'),
        D: loc('D'),
      }
      gl.useProgram(program)
      gl.uniform1i(loc('N'), 0)
      compiled.set(mode, result)
      return result
    })()
    compiling.set(mode, job)
    return job
  }

  mark('ink:compile-start')
  const first = await compileMode(initial.mode)
  mark('ink:compile-end')
  if (!first || disposed) return null

  let layers: Layer[] = [{ spec: initial, start: 1, weight: 1 }]
  let progress = 1
  let latest = initial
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

  const apply = (spec: InkSpec, immediate: boolean) => {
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
  }

  return {
    get animating() {
      return progress < 1
    },

    setTarget(spec, immediate) {
      latest = spec
      if (compiled.has(spec.mode)) {
        apply(spec, immediate)
        return
      }
      // Motif pas encore compilé : on le compile, puis la transition démarre si ce projet est
      // toujours le dernier demandé.
      void compileMode(spec.mode).then((program) => {
        if (program && !disposed && same(latest, spec)) apply(spec, immediate)
      })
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
      gl.viewport(0, 0, width, height)
      let drawn = 0
      layers.slice(0, SLOTS).forEach((layer) => {
        const program = compiled.get(layer.spec.mode)
        if (!program) return
        const duo = DUOS[layer.spec.duo]
        gl.useProgram(program.program)
        gl.uniform2f(program.r, width, height)
        gl.uniform1f(program.t, time)
        gl.uniform1f(program.k, unitsPerPixel)
        gl.uniform1f(program.S, layer.spec.seed)
        // Le premier programme est opaque, le suivant se mélange avec son poids.
        if (drawn === 0) gl.disable(gl.BLEND)
        else gl.enable(gl.BLEND)
        gl.uniform1f(program.A, drawn === 0 ? 1 : layer.weight)
        gl.uniform3fv(program.L, duo.light)
        gl.uniform3fv(program.Mi, duo.mid)
        gl.uniform3fv(program.D, duo.deep)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        drawn++
      })
    },

    dispose() {
      disposed = true
      compiled.forEach((p) => {
        gl.deleteProgram(p.program)
        gl.deleteShader(p.fragment)
      })
      gl.deleteShader(vertex)
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
    },
  }
}
