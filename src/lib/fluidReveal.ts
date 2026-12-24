/**
 * Fluid reveal for RevealCompare: a small real-time fluid simulation on the GPU (WebGL2). Mouse moves push
 * "ink" around; it swirls, spreads, and fades like ink in water. The card shows the new screenshot wherever
 * there's enough ink, cut with a hard, anti-aliased edge, and a slow noise pattern multiplied into the ink
 * opens holes inside big areas. Around the revealed shape the old site smudges (blurs) while the liquid moves
 * through it and only clears up where it has settled for a while. Same idea as the hover reveal on landonorris.com, written from scratch
 * (classic "stable fluids": advect, add swirl, make it incompressible with a pressure solve).
 *
 * Browser only. Loaded with a dynamic import, so it's its own small file and only downloads near the card.
 * Returns null when the device can't run it (no WebGL2 or no float render targets); the card still works
 * without it through the Fix this site button.
 */

export interface FluidReveal {
  /** Mouse moved: (x, y) in 0–1 card coordinates (y up), (dx, dy) how far it moved since the last event */
  move: (x: number, y: number, dx: number, dy: number) => void
  /** Clears all ink right away (used when the card switches to the new site) */
  clear: () => void
  destroy: () => void
}

// Tuning
const SIM_RES = 128 // velocity grid, short side
const DYE_RES = 320 // ink grid, short side
const PRESSURE_ITERATIONS = 20
const CURL = 12 // swirl strength
const VELOCITY_FADE = 1.3 // per second
const INK_FADE = 0.7 // per second
const FORCE = 4500
const FOCUS_TIME = 1.1 // seconds a spot has to sit still before it's fully sharp
const BLUR = 6.0 // old site's blur where the liquid is moving (mipmap level)
const WARP = 0.0009 // how far moving liquid drags the old site (per unit of speed)
const STILL = 25.0 // ink moving slower than this (grid cells per second) counts as still
const MOVING = 90.0 // ink moving faster than this is fully blurred again
const RUN_AFTER_INPUT = 6000 // ms the simulation keeps running after the last mouse move

const VERTEX = `#version 300 es
in vec2 aPos;
uniform vec2 uTexel;
out vec2 vUv, vL, vR, vT, vB;
void main() {
  vUv = aPos * 0.5 + 0.5;
  vL = vUv - vec2(uTexel.x, 0.0);
  vR = vUv + vec2(uTexel.x, 0.0);
  vT = vUv + vec2(0.0, uTexel.y);
  vB = vUv - vec2(0.0, uTexel.y);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`

const HEAD = `#version 300 es
precision highp float;
in vec2 vUv, vL, vR, vT, vB;
out vec4 outColor;
`

const SPLAT = `${HEAD}
uniform sampler2D uTarget;
uniform float uAspect, uRadius;
uniform vec2 uPoint;
uniform vec3 uColor;
void main() {
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  vec3 add = exp(-dot(p, p) / uRadius) * uColor;
  outColor = vec4(texture(uTarget, vUv).xyz + add, 1.0);
}`

const ADVECT = `${HEAD}
uniform sampler2D uVelocity, uSource;
uniform vec2 uVelTexel;
uniform float uDt, uFade;
uniform vec4 uFadeMask;
void main() {
  vec2 from = vUv - uDt * texture(uVelocity, vUv).xy * uVelTexel;
  outColor = texture(uSource, from) / (1.0 + uFade * uDt * uFadeMask);
}`

// Focus: y climbs slowly from 0 to 1 only where the ink has settled. Where the liquid is moving it drops
// back fast (the faster it moves, the blurrier), and it resets once the ink is gone
const FOCUS = `${HEAD}
uniform sampler2D uInk, uVelocity;
uniform float uDt, uRate, uStill, uMoving;
void main() {
  vec4 c = texture(uInk, vUv);
  float speed = length(texture(uVelocity, vUv).xy);
  float motion = smoothstep(uStill, uMoving, speed);
  float rate = c.x < 0.02 ? -6.0 * uRate : mix(uRate, -3.0 * uRate, motion);
  c.y = clamp(c.y + uDt * rate, 0.0, 1.0);
  if (c.x < 0.02) c.y = 0.0;
  outColor = c;
}`

const CURL_SHADER = `${HEAD}
uniform sampler2D uVelocity;
void main() {
  float l = texture(uVelocity, vL).y;
  float r = texture(uVelocity, vR).y;
  float t = texture(uVelocity, vT).x;
  float b = texture(uVelocity, vB).x;
  outColor = vec4(0.5 * (r - l - t + b), 0.0, 0.0, 1.0);
}`

const VORTICITY = `${HEAD}
uniform sampler2D uVelocity, uCurl;
uniform float uCurlStrength, uDt;
void main() {
  float l = texture(uCurl, vL).x;
  float r = texture(uCurl, vR).x;
  float t = texture(uCurl, vT).x;
  float b = texture(uCurl, vB).x;
  float c = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(t) - abs(b), abs(r) - abs(l));
  force /= length(force) + 0.0001;
  force *= uCurlStrength * c;
  force.y *= -1.0;
  vec2 v = texture(uVelocity, vUv).xy + force * uDt;
  outColor = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
}`

const DIVERGENCE = `${HEAD}
uniform sampler2D uVelocity;
void main() {
  float l = texture(uVelocity, vL).x;
  float r = texture(uVelocity, vR).x;
  float t = texture(uVelocity, vT).y;
  float b = texture(uVelocity, vB).y;
  vec2 c = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) l = -c.x;
  if (vR.x > 1.0) r = -c.x;
  if (vT.y > 1.0) t = -c.y;
  if (vB.y < 0.0) b = -c.y;
  outColor = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
}`

const SCALE = `${HEAD}
uniform sampler2D uTexture;
uniform float uValue;
void main() {
  outColor = uValue * texture(uTexture, vUv);
}`

const PRESSURE = `${HEAD}
uniform sampler2D uPressure, uDivergence;
void main() {
  float l = texture(uPressure, vL).x;
  float r = texture(uPressure, vR).x;
  float t = texture(uPressure, vT).x;
  float b = texture(uPressure, vB).x;
  float d = texture(uDivergence, vUv).x;
  outColor = vec4((l + r + b + t - d) * 0.25, 0.0, 0.0, 1.0);
}`

const GRADIENT = `${HEAD}
uniform sampler2D uPressure, uVelocity;
void main() {
  float l = texture(uPressure, vL).x;
  float r = texture(uPressure, vR).x;
  float t = texture(uPressure, vT).x;
  float b = texture(uPressure, vB).x;
  vec2 v = texture(uVelocity, vUv).xy - vec2(r - l, t - b);
  outColor = vec4(v, 0.0, 1.0);
}`

// Final picture: the new screenshot (sharp) where (ink x noise) passes the threshold. Around it, wherever there's
// a little ink, the old screenshot is drawn blurred, so the old site smudges as the liquid moves through it and
// clears up once it settles. Transparent elsewhere (the real old screenshot shows through)
const DISPLAY = `${HEAD}
#define BLUR ${BLUR.toFixed(2)}
#define WARP ${WARP.toFixed(5)}
#define STILL ${STILL.toFixed(1)}
#define MOVING ${MOVING.toFixed(1)}
uniform sampler2D uInk, uImage, uOld, uVelocity;
uniform vec2 uTexel;
uniform float uTime, uAspect;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
// Ink x noise at a point: the new site shows where this passes 0.42
float paint(vec2 uv) {
  vec2 p = uv * vec2(uAspect, 1.0);
  float n = 0.65 * noise(p * 3.2 + vec2(uTime * 0.08, -uTime * 0.05))
          + 0.35 * noise(p * 7.0 + vec2(-uTime * 0.12, uTime * 0.1));
  return texture(uInk, uv).x * (0.3 + 1.4 * n);
}
void main() {
  vec4 ink = texture(uInk, vUv);
  float m = paint(vUv);
  float w = fwidth(m) * 0.8 + 0.002;
  float a = smoothstep(0.42 - w, 0.42 + w, m);

  // Small leftover bits of the old site: if most of the area around a spot is revealed, it's a little island,
  // so the new site shows through it partly. Islands get more solid as they grow
  if (a < 1.0 && ink.x > 0.05) {
    float around = 0.0;
    for (int i = 0; i < 12; i++) {
      float t = float(i) * 0.5236;
      vec2 d = vec2(cos(t) / uAspect, sin(t));
      around += step(0.42, paint(vUv + d * 0.035)) + step(0.42, paint(vUv + d * 0.07));
    }
    float island = smoothstep(0.55, 0.95, around / 24.0);
    a = mix(a, 1.0, island * 0.8);
  }
  // Old site: wherever the liquid moves it gets dragged along the flow and blurred hard; it clears up again
  // once the liquid settles
  vec2 vel = texture(uVelocity, vUv).xy;
  float motion = smoothstep(STILL * 0.3, MOVING, length(vel));
  float smudge = max(smoothstep(0.01, 0.15, ink.x) * (1.0 - smoothstep(0.0, 1.0, ink.y)), motion);
  vec2 uv = vUv - vel * WARP * smudge;
  float lod = BLUR * smudge;
  vec2 o = uTexel * exp2(lod) * 1.4;
  vec3 old = (textureLod(uOld, uv, lod).rgb * 2.0
    + textureLod(uOld, uv + vec2(o.x, o.y), lod).rgb
    + textureLod(uOld, uv + vec2(-o.x, o.y), lod).rgb
    + textureLod(uOld, uv + vec2(o.x, -o.y), lod).rgb
    + textureLod(uOld, uv - o, lod).rgb
    + textureLod(uOld, uv + vec2(o.x * 1.6, 0.0), lod).rgb
    + textureLod(uOld, uv - vec2(o.x * 1.6, 0.0), lod).rgb
    + textureLod(uOld, uv + vec2(0.0, o.y * 1.6), lod).rgb
    + textureLod(uOld, uv - vec2(0.0, o.y * 1.6), lod).rgb) / 10.0;
  float k = smoothstep(0.0, 0.2, smudge);
  vec3 col = texture(uImage, vUv).rgb * a + old * k * (1.0 - a);
  outColor = vec4(col, a + k * (1.0 - a));
}`

interface Target {
  tex: WebGLTexture
  fbo: WebGLFramebuffer
  w: number
  h: number
}

interface PingPong {
  read: Target
  write: Target
  w: number
  h: number
  swap: () => void
}

interface Program {
  program: WebGLProgram
  u: Record<string, WebGLUniformLocation>
}

export function createFluidReveal(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  oldImage: HTMLImageElement,
): FluidReveal | null {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false })
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null

  // ─── Setup ──────────────────────────────────────────────────────────────────

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
  }
  const vertex = compile(gl.VERTEX_SHADER, VERTEX)
  if (!vertex) return null

  const makeProgram = (fragmentSource: string): Program | null => {
    const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource)
    const program = gl.createProgram()
    if (!fragment || !program) return null
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.bindAttribLocation(program, 0, 'aPos')
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
    const u: Record<string, WebGLUniformLocation> = {}
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(program, i)
      const location = info && gl.getUniformLocation(program, info.name)
      if (info && location) u[info.name] = location
    }
    return { program, u }
  }

  const programs = {
    splat: makeProgram(SPLAT),
    advect: makeProgram(ADVECT),
    curl: makeProgram(CURL_SHADER),
    vorticity: makeProgram(VORTICITY),
    divergence: makeProgram(DIVERGENCE),
    scale: makeProgram(SCALE),
    pressure: makeProgram(PRESSURE),
    gradient: makeProgram(GRADIENT),
    display: makeProgram(DISPLAY),
    focus: makeProgram(FOCUS),
  }
  if (Object.values(programs).some((p) => !p)) return null
  const P = programs as Record<keyof typeof programs, Program>

  // One full-card quad, drawn for every pass
  const quad = gl.createVertexArray()
  gl.bindVertexArray(quad)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.enableVertexAttribArray(0)

  const makeTarget = (w: number, h: number): Target | null => {
    const tex = gl.createTexture()
    const fbo = gl.createFramebuffer()
    if (!tex || !fbo) return null
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return null
    gl.viewport(0, 0, w, h)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    return { tex, fbo, w, h }
  }

  const makePingPong = (w: number, h: number): PingPong | null => {
    const a = makeTarget(w, h)
    const b = makeTarget(w, h)
    if (!a || !b) return null
    const pair: PingPong = {
      read: a,
      write: b,
      w,
      h,
      swap: () => {
        const t = pair.read
        pair.read = pair.write
        pair.write = t
      },
    }
    return pair
  }

  const gridSize = (short: number) => {
    const aspect = canvas.width / Math.max(1, canvas.height)
    return aspect >= 1 ? [Math.round(short * aspect), short] : [short, Math.round(short / aspect)]
  }
  const [simW, simH] = gridSize(SIM_RES)
  const [dyeW, dyeH] = gridSize(DYE_RES)
  const velocity = makePingPong(simW, simH)
  const ink = makePingPong(dyeW, dyeH)
  const pressure = makePingPong(simW, simH)
  const curl = makeTarget(simW, simH)
  const divergence = makeTarget(simW, simH)
  if (!velocity || !ink || !pressure || !curl || !divergence) return null

  // Both screenshots as textures (with mipmaps, so the old one's blur is cheap)
  const loadTexture = (source: HTMLImageElement) => {
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return tex
  }
  const imageTex = loadTexture(image)
  const oldTex = loadTexture(oldImage)

  // ─── Drawing helpers ────────────────────────────────────────────────────────

  const use = (p: Program, texel: [number, number]) => {
    gl.useProgram(p.program)
    gl.uniform2f(p.u.uTexel, texel[0], texel[1])
    return p.u
  }
  const bindTex = (unit: number, tex: WebGLTexture | null) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    return unit
  }
  const draw = (target: Target | null) => {
    if (target) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo)
      gl.viewport(0, 0, target.w, target.h)
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0)
  }
  const simTexel: [number, number] = [1 / simW, 1 / simH]
  const dyeTexel: [number, number] = [1 / dyeW, 1 / dyeH]

  const splat = (target: PingPong, x: number, y: number, color: [number, number, number], radius: number) => {
    const u = use(P.splat, [1 / target.w, 1 / target.h])
    gl.uniform1i(u.uTarget, bindTex(0, target.read.tex))
    gl.uniform1f(u.uAspect, canvas.width / canvas.height)
    gl.uniform2f(u.uPoint, x, y)
    gl.uniform3f(u.uColor, color[0], color[1], color[2])
    gl.uniform1f(u.uRadius, radius)
    draw(target.write)
    target.swap()
  }

  // ─── Simulation ─────────────────────────────────────────────────────────────

  const step = (dt: number) => {
    gl.disable(gl.BLEND)

    let u = use(P.curl, simTexel)
    gl.uniform1i(u.uVelocity, bindTex(0, velocity.read.tex))
    draw(curl)

    u = use(P.vorticity, simTexel)
    gl.uniform1i(u.uVelocity, bindTex(0, velocity.read.tex))
    gl.uniform1i(u.uCurl, bindTex(1, curl.tex))
    gl.uniform1f(u.uCurlStrength, CURL)
    gl.uniform1f(u.uDt, dt)
    draw(velocity.write)
    velocity.swap()

    u = use(P.divergence, simTexel)
    gl.uniform1i(u.uVelocity, bindTex(0, velocity.read.tex))
    draw(divergence)

    u = use(P.scale, simTexel)
    gl.uniform1i(u.uTexture, bindTex(0, pressure.read.tex))
    gl.uniform1f(u.uValue, 0.8)
    draw(pressure.write)
    pressure.swap()

    u = use(P.pressure, simTexel)
    gl.uniform1i(u.uDivergence, bindTex(0, divergence.tex))
    for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
      gl.uniform1i(u.uPressure, bindTex(1, pressure.read.tex))
      draw(pressure.write)
      pressure.swap()
    }

    u = use(P.gradient, simTexel)
    gl.uniform1i(u.uPressure, bindTex(0, pressure.read.tex))
    gl.uniform1i(u.uVelocity, bindTex(1, velocity.read.tex))
    draw(velocity.write)
    velocity.swap()

    u = use(P.advect, simTexel)
    gl.uniform2f(u.uVelTexel, simTexel[0], simTexel[1])
    gl.uniform1f(u.uDt, dt)
    gl.uniform1i(u.uVelocity, bindTex(0, velocity.read.tex))
    gl.uniform1i(u.uSource, bindTex(0, velocity.read.tex))
    gl.uniform1f(u.uFade, VELOCITY_FADE)
    gl.uniform4f(u.uFadeMask, 1, 1, 1, 1)
    draw(velocity.write)
    velocity.swap()

    u = use(P.advect, dyeTexel)
    gl.uniform2f(u.uVelTexel, simTexel[0], simTexel[1])
    gl.uniform1f(u.uDt, dt)
    gl.uniform1i(u.uVelocity, bindTex(0, velocity.read.tex))
    gl.uniform1i(u.uSource, bindTex(1, ink.read.tex))
    gl.uniform1f(u.uFade, INK_FADE)
    gl.uniform4f(u.uFadeMask, 1, 0, 0, 0)
    draw(ink.write)
    ink.swap()

    u = use(P.focus, dyeTexel)
    gl.uniform1i(u.uInk, bindTex(0, ink.read.tex))
    gl.uniform1i(u.uVelocity, bindTex(1, velocity.read.tex))
    gl.uniform1f(u.uDt, dt)
    gl.uniform1f(u.uRate, 1 / FOCUS_TIME)
    gl.uniform1f(u.uStill, STILL)
    gl.uniform1f(u.uMoving, MOVING)
    draw(ink.write)
    ink.swap()
  }

  const render = (time: number) => {
    const u = use(P.display, [1 / canvas.width, 1 / canvas.height])
    gl.uniform1i(u.uInk, bindTex(0, ink.read.tex))
    gl.uniform1i(u.uImage, bindTex(1, imageTex))
    gl.uniform1i(u.uOld, bindTex(2, oldTex))
    gl.uniform1i(u.uVelocity, bindTex(3, velocity.read.tex))
    gl.uniform1f(u.uTime, time)
    gl.uniform1f(u.uAspect, canvas.width / canvas.height)
    draw(null)
  }

  // ─── Loop: runs only while there's recent mouse input ───────────────────────

  let frame = 0
  let running = false
  let lastInput = 0
  let lastFrame = 0
  let pending: { x: number; y: number; dx: number; dy: number }[] = []

  const tick = (now: number) => {
    const dt = Math.min((now - lastFrame) / 1000, 1 / 30)
    lastFrame = now
    for (const m of pending) {
      const speed = Math.hypot(m.dx * (canvas.width / canvas.height), m.dy)
      const fast = Math.min(1, speed / 0.06)
      const radius = 0.0022 * (1 + 2.5 * fast)
      splat(velocity, m.x, m.y, [m.dx * FORCE, m.dy * FORCE, 0], radius)
      splat(ink, m.x, m.y, [0.35 + 0.5 * fast, 0, 0], radius)
    }
    pending = []
    step(dt)
    render(now / 1000)

    if (now - lastInput < RUN_AFTER_INPUT) {
      frame = requestAnimationFrame(tick)
    } else {
      running = false
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
    }
  }

  const clearTarget = (t: Target) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
  }

  let lost = false
  const onLost = (e: Event) => {
    e.preventDefault()
    lost = true
    cancelAnimationFrame(frame)
    running = false
  }
  canvas.addEventListener('webglcontextlost', onLost)

  return {
    move: (x, y, dx, dy) => {
      if (lost) return
      pending.push({ x, y, dx, dy })
      lastInput = performance.now()
      if (!running) {
        running = true
        lastFrame = lastInput
        frame = requestAnimationFrame(tick)
      }
    },
    clear: () => {
      if (lost) return
      pending = []
      for (const t of [velocity.read, velocity.write, ink.read, ink.write, pressure.read, pressure.write]) clearTarget(t)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
    },
    destroy: () => {
      cancelAnimationFrame(frame)
      running = false
      canvas.removeEventListener('webglcontextlost', onLost)
    },
  }
}
