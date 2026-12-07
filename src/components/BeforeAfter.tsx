import { useState } from 'react'
import { ChevronsLeftRight } from 'lucide-react'

interface BeforeAfterProps {
  before: { src: string; alt: string }
  after: { src: string; alt: string }
}

/**
 * Drag (or use arrow keys) to wipe between a "before" and "after" image.
 * A transparent range input sits on top so it works with mouse, touch, and keyboard.
 */
export function BeforeAfter({ before, after }: BeforeAfterProps) {
  const [position, setPosition] = useState(50)

  return (
    <div className="relative aspect-[16/10] w-full select-none overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-2xl shadow-black/30">
      {/* After: full image underneath */}
      <img src={after.src} alt={after.alt} className="absolute inset-0 h-full w-full object-cover" />

      {/* Before: same size, clipped to the left of the handle */}
      <img
        src={before.src}
        alt={before.alt}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      />

      {/* Labels */}
      <span className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-zinc-950/75 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
        Before
      </span>
      <span className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-red-500 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-on-red">
        After
      </span>

      {/* Handle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.4)]"
        style={{ left: `${position}%` }}
      >
        <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-red-500 text-on-red shadow-lg">
          <ChevronsLeftRight className="h-5 w-5" />
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        aria-label="Drag to compare the old and new website"
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  )
}
