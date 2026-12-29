import { useRef, useEffect } from 'react'

interface StarData {
  x: number
  y: number
  z: number           // depth: 0=far, 1=near
  size: number
  baseOpacity: number
  twinklePhase: number
  twinkleSpeed: number
}

interface ShootingStarData {
  x: number
  y: number
  nx: number          // normalised direction
  ny: number
  length: number
  life: number
  maxLife: number
}

// Desktop gets the full 280; smaller screens get fewer (same density, less work per frame)
const MAX_STARS = 280
const PIXELS_PER_STAR = 4500

export function SpaceBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const rawCanvas = canvasRef.current
    if (!rawCanvas) return
    const rawCtx = rawCanvas.getContext('2d')
    if (!rawCtx) return

    // Stable non-null references for use inside closures
    const el: HTMLCanvasElement = rawCanvas
    const cx: CanvasRenderingContext2D = rawCtx

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let raf = 0
    let running = false
    let onScreen = true
    let w = 0
    let h = 0
    let stars: StarData[] = []
    let shooters: ShootingStarData[] = []
    let lastShot = 0

    const mouse = { x: 0, y: 0 }
    const target = { x: 0, y: 0 }

    // ── init ──────────────────────────────────────────────────────────────────

    function createStar(): StarData {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        z: Math.random(),
        size: Math.random() * 1.6 + 0.2,
        baseOpacity: Math.random() * 0.6 + 0.25,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.8 + 0.3,
      }
    }

    // Keeps the stars already there (moved in proportion to the new size) and only adds or drops the
    // difference. Making a new random set on every resize made the whole sky jump
    function fitStars(prevW: number, prevH: number) {
      const count = Math.min(MAX_STARS, Math.round((w * h) / PIXELS_PER_STAR))
      if (prevW > 0 && prevH > 0) {
        for (const s of stars) {
          s.x *= w / prevW
          s.y *= h / prevH
        }
      }
      stars.length = Math.min(stars.length, count)
      while (stars.length < count) stars.push(createStar())
    }

    function spawnShooter() {
      const fromTop = Math.random() > 0.35
      const x = fromTop ? Math.random() * w * 0.8 : Math.random() * w * 0.2
      const y = fromTop ? 0 : Math.random() * h * 0.4
      const angle = Math.PI / 6 + Math.random() * (Math.PI / 5)
      shooters.push({
        x,
        y,
        nx: Math.cos(angle),
        ny: Math.sin(angle),
        length: 80 + Math.random() * 100,
        life: 0,
        maxLife: 55 + Math.random() * 35,
      })
    }

    // The nebula never changes, so it's drawn once per resize onto its own canvas and copied each frame
    const nebula = document.createElement('canvas')
    // One soft white glow, scaled and faded per star (creating a gradient per star per frame is slow)
    const glowSprite = document.createElement('canvas')
    glowSprite.width = glowSprite.height = 64
    const gctx = glowSprite.getContext('2d')
    if (gctx) {
      const g = gctx.createRadialGradient(32, 32, 0, 32, 32, 32)
      g.addColorStop(0, 'rgba(255, 235, 235, 1)')
      g.addColorStop(1, 'rgba(255, 235, 235, 0)')
      gctx.fillStyle = g
      gctx.fillRect(0, 0, 64, 64)
    }

    function resize() {
      // Above 2x the extra pixels aren't visible on a soft background, just slower
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const nextW = el.offsetWidth
      const nextH = el.offsetHeight
      const pixelW = Math.floor(nextW * dpr)
      const pixelH = Math.floor(nextH * dpr)
      // Nothing changed: setting the canvas size would wipe it for no reason
      if (nextW === w && nextH === h && el.width === pixelW && el.height === pixelH) return
      if (nextW === 0 || nextH === 0) return

      const prevW = w
      const prevH = h
      w = nextW
      h = nextH
      el.width = pixelW
      el.height = pixelH
      cx.scale(dpr, dpr)
      if (prevW === 0) {
        mouse.x = target.x = w / 2
        mouse.y = target.y = h / 2
      }
      fitStars(prevW, prevH)

      nebula.width = el.width
      nebula.height = el.height
      const nctx = nebula.getContext('2d')
      if (nctx) {
        nctx.scale(dpr, dpr)
        drawNebula(nctx)
      }

      // Setting the canvas size cleared it: redraw now, or it's blank until the next animation frame
      draw(performance.now())
    }

    // ── draw helpers ──────────────────────────────────────────────────────────

    function drawNebula(cx: CanvasRenderingContext2D) {
      // red — top-left
      const g1 = cx.createRadialGradient(w * 0.15, h * 0.22, 0, w * 0.15, h * 0.22, w * 0.52)
      g1.addColorStop(0,   'rgba(220, 38, 38, 0.09)')
      g1.addColorStop(0.4, 'rgba(220, 38, 38, 0.05)')
      g1.addColorStop(1,   'rgba(0,0,0,0)')
      cx.fillStyle = g1
      cx.fillRect(0, 0, w, h)

      const g2 = cx.createRadialGradient(w * 0.88, h * 0.78, 0, w * 0.88, h * 0.78, w * 0.42)
      g2.addColorStop(0,   'rgba(244, 63, 94, 0.05)')
      g2.addColorStop(0.5, 'rgba(244, 63, 94, 0.02)')
      g2.addColorStop(1,   'rgba(0,0,0,0)')
      cx.fillStyle = g2
      cx.fillRect(0, 0, w, h)

      const g3 = cx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, w * 0.6)
      g3.addColorStop(0,   'rgba(80, 10, 10, 0.04)')
      g3.addColorStop(1,   'rgba(0,0,0,0)')
      cx.fillStyle = g3
      cx.fillRect(0, 0, w, h)

      // violet/indigo — top-right, counterpoint to the red top-left
      const g4 = cx.createRadialGradient(w * 0.84, h * 0.12, 0, w * 0.84, h * 0.12, w * 0.62)
      g4.addColorStop(0,   'rgba(99, 102, 241, 0.10)')
      g4.addColorStop(0.45, 'rgba(99, 102, 241, 0.04)')
      g4.addColorStop(1,   'rgba(0,0,0,0)')
      cx.fillStyle = g4
      cx.fillRect(0, 0, w, h)

      // deep violet — bottom-left, balances the rose bottom-right
      const g5 = cx.createRadialGradient(w * 0.18, h * 0.85, 0, w * 0.18, h * 0.85, w * 0.36)
      g5.addColorStop(0,   'rgba(124, 58, 237, 0.08)')
      g5.addColorStop(0.5, 'rgba(124, 58, 237, 0.03)')
      g5.addColorStop(1,   'rgba(0,0,0,0)')
      cx.fillStyle = g5
      cx.fillRect(0, 0, w, h)
    }

    function drawStars(t: number) {
      const mx = reduced ? 0 : mouse.x / w - 0.5
      const my = reduced ? 0 : mouse.y / h - 0.5
      const PARALLAX = 28

      for (const s of stars) {
        const twinkle = reduced ? 0 : Math.sin(t * s.twinkleSpeed + s.twinklePhase)
        const opacity = s.baseOpacity * (0.78 + 0.22 * twinkle)

        const sx = ((s.x + mx * s.z * PARALLAX) % w + w) % w
        const sy = ((s.y + my * s.z * PARALLAX) % h + h) % h

        if (s.size > 1.1) {
          const r = s.size * 4
          cx.globalAlpha = opacity * 0.28
          cx.drawImage(glowSprite, sx - r, sy - r, r * 2, r * 2)
          cx.globalAlpha = 1
        }

        cx.fillStyle = `rgba(255, 248, 248, ${opacity})`
        cx.beginPath()
        cx.arc(sx, sy, s.size, 0, Math.PI * 2)
        cx.fill()
      }
    }

    function drawShooters(timestamp: number) {
      if (timestamp - lastShot > 4000 + Math.random() * 2000) {
        spawnShooter()
        lastShot = timestamp
      }

      shooters = shooters.filter(s => s.life <= s.maxLife)

      for (const s of shooters) {
        const progress = s.life / s.maxLife
        const alpha = Math.sin(progress * Math.PI) * 0.9

        const travel = s.length * progress * 2
        const headX = s.x + s.nx * travel
        const headY = s.y + s.ny * travel
        const tailX = headX - s.nx * s.length
        const tailY = headY - s.ny * s.length

        const grad = cx.createLinearGradient(headX, headY, tailX, tailY)
        grad.addColorStop(0,    `rgba(255, 245, 245, ${alpha})`)
        grad.addColorStop(0.25, `rgba(255, 210, 210, ${alpha * 0.5})`)
        grad.addColorStop(1,    'rgba(255, 180, 180, 0)')

        cx.save()
        cx.strokeStyle = grad
        cx.lineWidth = 1.5
        cx.lineCap = 'round'
        cx.shadowColor = 'rgba(255, 200, 200, 0.6)'
        cx.shadowBlur = 4
        cx.beginPath()
        cx.moveTo(headX, headY)
        cx.lineTo(tailX, tailY)
        cx.stroke()
        cx.restore()

        s.life++
      }
    }

    // ── loop ──────────────────────────────────────────────────────────────────

    function draw(timestamp: number) {
      const t = timestamp * 0.001

      if (!reduced) {
        mouse.x += (target.x - mouse.x) * 0.045
        mouse.y += (target.y - mouse.y) * 0.045
      }

      cx.clearRect(0, 0, w, h)
      cx.drawImage(nebula, 0, 0, w, h)
      drawStars(t)
      if (!reduced) drawShooters(timestamp)
    }

    function loop(timestamp: number) {
      draw(timestamp)
      raf = requestAnimationFrame(loop)
    }

    // Only animate while the hero is on screen and the tab is visible
    function updateRunning() {
      const shouldRun = onScreen && !document.hidden
      if (shouldRun && !running) raf = requestAnimationFrame(loop)
      if (!shouldRun && running) cancelAnimationFrame(raf)
      running = shouldRun
    }

    // ── events ────────────────────────────────────────────────────────────────

    function onMouseMove(e: MouseEvent) {
      const rect = el.getBoundingClientRect()
      target.x = e.clientX - rect.left
      target.y = e.clientY - rect.top
    }

    function onVisibility() {
      updateRunning()
    }

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      updateRunning()
    })
    io.observe(el)

    const ro = new ResizeObserver(resize)
    ro.observe(el)
    resize()

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    updateRunning()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 block h-full w-full"
      aria-hidden="true"
    />
  )
}
