import { useEffect, useRef, useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'

// Small text, chunky padding. Colors are fixed (they sit on the screenshots, so they don't flip in light mode)
const tagClass =
  'pointer-events-none absolute bottom-4 rounded-full px-5 py-2.5 text-[0.625rem] font-semibold uppercase leading-none tracking-[0.18em] sm:bottom-5 sm:px-6 sm:py-3 sm:text-xs'
const beforeTagClass = 'bg-black/70 text-[#fff]/90'
// The amber of the "Get a Quote" button on the new Dallah site
const afterTagClass = 'overflow-hidden bg-[#ee9c2a] text-[#1c1206]'

/** CSS-style cubic-bezier(x1, y1, x2, y2) easing as a function of progress (0 to 1) */
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const bez = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3
  const slope = (t: number, a: number, b: number) => 3 * a * (1 - t) ** 2 + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t ** 2
  return (x: number) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    // Find the curve's t for this x (Newton's method), then return its y
    let t = x
    for (let i = 0; i < 8; i++) {
      const d = slope(t, x1, x2)
      if (Math.abs(d) < 1e-6) break
      t -= (bez(t, x1, x2) - x) / d
      t = Math.min(1, Math.max(0, t))
    }
    return bez(t, y1, y2)
  }
}

interface Shot {
  src: string
  srcSet: string
  alt: string
}

interface BeforeAfterSliderProps {
  before: Shot & { width: number; height: number }
  after: Shot
  /** Business name, for the slider's accessible label */
  name: string
}

/**
 * Old site on the left, new site on the right, with a handle to drag between them. The slider is a
 * real range input stretched over the whole image (invisible), so dragging anywhere, tapping, and the
 * arrow keys all work. Starts at 100% (old site) on the server and in the browser, so hydration matches.
 */
export function BeforeAfterSlider({ before, after, name }: BeforeAfterSliderProps) {
  // Starts on the old site. The first time it scrolls into view, the handle glides open a sliver, about
  // 180px of the new site (the "After" tag shimmers as it's revealed), then every 2 seconds it gives a small bounce, as a hint
  // that it can be dragged. Pauses while off screen and stops for good as soon as someone drags it. With
  // reduced motion it just sits open that sliver
  const [position, setPosition] = useState(100)
  // Goes up by one each time the new site is revealed; remounting the shimmer replays it
  const [shimmer, setShimmer] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const touchedRef = useRef(false)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    // Where it settles, in % from the left: about 180px of the new site showing (never more than 40%)
    const openAt = () => Math.max(60, 100 - (180 / el.clientWidth) * 100)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPosition(openAt())
      return
    }

    // Opening: eases in, then a long, gradual slowdown into the stop
    const openEase = cubicBezier(0.3, 0, 0.05, 1)

    const OPEN = 1600 // gliding open
    const PERIOD = 2000 // a bounce every 2 seconds after that
    const BOUNCE = 700 // how long each bounce takes to settle
    const BOUNCE_PX = 8 // how far it nudges open before springing back (subtle)

    let frame = 0
    let startedAt = 0
    let running = false
    let shimmered = false

    const tick = (now: number) => {
      if (touchedRef.current || !running) return
      const t = now - startedAt
      const OPEN_AT = openAt()
      let value: number
      if (t < OPEN) {
        value = 100 - (100 - OPEN_AT) * openEase(t / OPEN)
        if (!shimmered && t >= OPEN * 0.45) {
          shimmered = true
          setShimmer((n) => n + 1)
        }
      } else {
        // Rests for the first part of each period, then bounces: nudges further open and springs back,
        // with a smaller rebound or two (a damped wave that ends exactly at rest)
        const inPeriod = (t - OPEN) % PERIOD
        const start = PERIOD - BOUNCE
        if (inPeriod < start) value = OPEN_AT
        else {
          const p = (inPeriod - start) / BOUNCE
          const amplitude = (BOUNCE_PX / el.clientWidth) * 100
          value = OPEN_AT - amplitude * Math.sin(p * Math.PI * 3) * (1 - p) ** 2
        }
      }
      setPosition(value)
      frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (touchedRef.current) return
        if (entry.isIntersecting && !running) {
          running = true
          const now = performance.now()
          // First time: open from the start. Coming back: skip straight to the bouncing
          startedAt = startedAt ? now - OPEN : now
          frame = requestAnimationFrame(tick)
        } else if (!entry.isIntersecting && running) {
          running = false
          cancelAnimationFrame(frame)
        }
      },
      { threshold: 0.5 },
    )
    observer.observe(el)
    return () => {
      running = false
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 select-none"
      style={{ aspectRatio: `${before.width} / ${before.height}` }}
    >
      {/* New site underneath with its "After" tag. The old site and its "Before" tag sit on top, cut off
          at the handle, so each tag disappears once its side is fully covered */}
      <img
        src={after.src}
        srcSet={after.srcSet}
        sizes="(min-width: 1280px) 1216px, 100vw"
        alt={after.alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-top"
      />
      <span aria-hidden="true" className={cn(tagClass, afterTagClass, 'right-4 sm:right-5')}>
        After
        {shimmer > 0 && (
          <span
            key={shimmer}
            className="absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#fff]/70 to-transparent animate-[tag-shimmer_0.9s_ease-out_both]"
          />
        )}
      </span>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        <img
          src={before.src}
          srcSet={before.srcSet}
          sizes="(min-width: 1280px) 1216px, 100vw"
          alt={before.alt}
          width={before.width}
          height={before.height}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <span aria-hidden="true" className={cn(tagClass, beforeTagClass, 'left-4 sm:left-5')}>
          Before
        </span>
      </div>

      {/* Divider and handle */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-white/60" style={{ left: `${position}%` }}>
        <span className="absolute top-1/2 left-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-zinc-900/85 text-zinc-200 shadow-lg shadow-black/40 backdrop-blur-sm">
          <MoveHorizontal className="h-5 w-5" />
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        step={0.1}
        value={position}
        onChange={(event) => {
          touchedRef.current = true
          setPosition(Number(event.target.value))
        }}
        aria-label={`Compare ${name}'s old and new website: left shows the old site, right shows the new one`}
        className="absolute inset-0 h-full w-full cursor-ew-resize appearance-none opacity-0"
      />
    </div>
  )
}
