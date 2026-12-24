import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { RotateCcw, Sparkles } from 'lucide-react'
import { CtaButton } from '@/components/CtaButton'
import { trackEvent } from '@/lib/analytics'
import { cn } from '@/lib/utils'
import type { FluidReveal } from '@/lib/fluidReveal'

interface Shot {
  src: string
  srcSet: string
  alt: string
}

interface RevealCompareProps {
  before: Shot
  after: Shot
  /** Width/height of the screenshots (both must be the same size) */
  width: number
  height: number
}

const SIZES = '(min-width: 1280px) 1216px, calc(100vw - 2rem)'

/**
 * A client's old site with a "Fix this site" button in the middle.
 * - Mouse: moving over the old site pushes "ink" around a small fluid simulation (src/lib/fluidReveal.ts),
 *   and the new site shows through wherever the ink is: it swirls, spreads, and breaks into irregular shapes
 *   with holes, like the hover reveal on landonorris.com. Faster moves push more ink. The simulation code only
 *   downloads near the card, and only on devices with a mouse
 * - Clicking the button (mouse, touch, or keyboard) fades the old site out (watery mess and all) to show the
 *   new site. "See the old site" fades it back.
 * Reduced motion, touch screens, or no WebGL2: no ink, and the button still works.
 */
export function RevealCompare({ before, after, width, height }: RevealCompareProps) {
  const [fixed, setFixed] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const afterImgRef = useRef<HTMLImageElement>(null)
  const beforeImgRef = useRef<HTMLImageElement>(null)
  const fluid = useRef<FluidReveal | null>(null)
  const last = useRef<{ x: number; y: number; t: number } | null>(null)

  // Browser only: size the canvas, then start the fluid once the card gets near the screen
  useEffect(() => {
    const canvas = canvasRef.current
    const stage = stageRef.current
    if (!canvas || !stage) return
    let cancelled = false

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const { width: w, height: h } = stage.getBoundingClientRect()
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(stage)

    const start = async () => {
      const img = afterImgRef.current
      const oldImg = beforeImgRef.current
      if (!img || !oldImg) return
      // Load the new screenshot now, so the fluid and the fade have it ready
      img.loading = 'eager'
      const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!canHover || reduced) return
      try {
        await Promise.all([img.decode(), oldImg.decode()])
        const { createFluidReveal } = await import('@/lib/fluidReveal')
        if (cancelled) return
        fluid.current = createFluidReveal(canvas, img, oldImg)
      } catch {
        // No fluid (image failed or the module couldn't load): the button still works
      }
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        void start()
      },
      { rootMargin: '600px 0px' },
    )
    io.observe(stage)

    return () => {
      cancelled = true
      ro.disconnect()
      io.disconnect()
      fluid.current?.destroy()
      fluid.current = null
    }
  }, [])

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (fixed || e.pointerType !== 'mouse' || !fluid.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width
    const y = 1 - (e.clientY - rect.top) / rect.height
    const now = performance.now()
    const prev = last.current
    last.current = { x, y, t: now }
    const fresh = !prev || now - prev.t > 120
    fluid.current.move(x, y, fresh ? 0 : x - prev.x, fresh ? 0 : y - prev.y)
  }

  const fix = () => {
    setFixed(true)
    // Leave the ink as it is while the new site fades in over it, then clear it
    window.setTimeout(() => fluid.current?.clear(), 800)
    trackEvent('fix_site_click')
  }

  const imgProps = { width, height, sizes: SIZES, loading: 'lazy', decoding: 'async' } as const

  return (
    <div>
      <div
        ref={stageRef}
        onPointerMove={onPointerMove}
        className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-2xl shadow-black/40"
      >
        {/* Sizer: keeps the card at the screenshots' aspect ratio */}
        <div aria-hidden="true" className="w-full" style={{ aspectRatio: `${width} / ${height}` }} />

        {/* The old site */}
        <img
          {...imgProps}
          ref={beforeImgRef}
          src={before.src}
          srcSet={before.srcSet}
          alt={before.alt}
          aria-hidden={fixed}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Mouse trail showing the new site through the old one */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* The new site: invisible until "Fix this site", then it fades in over the old site */}
        <div
          aria-hidden={!fixed}
          className={cn(
            'pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none',
            fixed ? 'opacity-100' : 'opacity-0',
          )}
        >
          <img
            {...imgProps}
            ref={afterImgRef}
            src={after.src}
            srcSet={after.srcSet}
            alt={after.alt}
            className="h-full w-full object-cover"
          />
        </div>

        <span
          className={cn(
            'absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider',
            fixed ? 'bg-red-600 text-on-red' : 'bg-zinc-950/80 text-white backdrop-blur-sm',
          )}
        >
          {fixed ? 'After' : 'Before'}
        </span>

        {fixed ? (
          <button
            type="button"
            onClick={() => setFixed(false)}
            className="absolute right-4 bottom-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-zinc-950/80 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 sm:text-sm"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            See the old site
          </button>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <CtaButton
              type="button"
              size="lg"
              onClick={fix}
              className="px-6 py-5 text-sm shadow-2xl shadow-black/60 sm:px-8 sm:py-6 sm:text-base"
            >
              <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />
              Fix this site
            </CtaButton>
          </div>
        )}

        <p className="sr-only" aria-live="polite">
          {fixed ? 'Showing the new site.' : ''}
        </p>
      </div>

      <p className={cn('mt-4 text-sm text-zinc-400', fixed && 'invisible')} aria-hidden="true">
        <span className="[@media(hover:hover)]:hidden">Their old site. Tap Fix this site to see what we built.</span>
        <span className="hidden [@media(hover:hover)]:inline">
          Their old site. Move your mouse over it, then hit Fix this site.
        </span>
      </p>
    </div>
  )
}
