import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronRight, X } from 'lucide-react'
import { PROMO, PROMO_DISMISS_KEY, PROMO_END_MS } from '@/lib/promo'
import { trackEvent, trackStartClick } from '@/lib/analytics'

// Offer bar under the Navbar (rendered inside the fixed header, same width as the nav) while
// PROMO.active. --promo-h (App.css) is the room it takes: its height plus the gap above it. Page
// heroes add it to their top padding. Solid background on purpose: a second backdrop-blur layer
// under the nav's made Chrome flicker the header while scrolling. Hiding the bar (dismissed, or past the deadline: see the
// <head> script added in vite.config.ts) gives that space back.
// The countdown only renders after mount, so the prerendered HTML always matches the first render.
export function PromoBar() {
  const now = useNow()

  useEffect(() => {
    if (now !== null && now >= PROMO_END_MS) document.documentElement.setAttribute('data-promo-expired', '')
  }, [now])

  if (!PROMO.active) return null

  function dismiss() {
    try {
      localStorage.setItem(PROMO_DISMISS_KEY, '1')
    } catch {
      // Private mode etc.: still hide it for this page view
    }
    document.documentElement.setAttribute('data-promo-dismissed', '')
    trackEvent('promo_dismiss')
  }

  return (
      <aside
        aria-label="Offer"
        className="promo-bar theme-dark relative mt-2 h-[calc(var(--promo-h)-0.5rem)] rounded-2xl border border-white/8 bg-zinc-900 text-[0.8125rem] text-zinc-200 shadow-lg shadow-black/30 md:text-[0.9375rem]"
      >
        {/* One calm sentence with an inline link (Apple-store style): no badges, no flashing */}
        <div className="flex h-full items-center justify-center px-11">
          <p className="flex flex-col items-center gap-y-0.5 text-center leading-snug md:flex-row md:gap-x-[0.3em]">
            <span>
              <span className="font-medium text-white">{PROMO.label}</span> {PROMO.text}
            </span>
            <span className="flex items-center gap-x-[0.3em]">
              <span>{PROMO.deadline}</span>
              <span className="sr-only">Ends {PROMO.endsAtLabel}.</span>
              {now !== null && now < PROMO_END_MS && (
                // Updates live; hidden from screen readers (the sentence above says when it ends)
                <span className="tabular-nums text-zinc-400" aria-hidden="true">
                  Ends in {formatLeft(PROMO_END_MS - now)}.
                </span>
              )}
              <Link
                to="/start"
                onClick={() => trackStartClick('promo_banner')}
                className="group ml-[0.2em] inline-flex items-center font-medium text-red-400 hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
              >
                Claim it
                <ChevronRight className="h-[1em] w-[1em] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss offer"
          className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-red-500"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </aside>
  )
}

/** The current time, updated every second; null until mounted (keeps hydration matching) */
function useNow() {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    if (!PROMO.active) return
    setNow(Date.now())
    const id = window.setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t >= PROMO_END_MS) window.clearInterval(id)
    }, 1000)
    return () => window.clearInterval(id)
  }, [])
  return now
}

const pad = (n: number) => String(n).padStart(2, '0')

/** "3d 04h 12m" (no seconds, so it reads calmly); the last hour adds seconds: "12m 09s" */
function formatLeft(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const d = Math.floor(total / 86400)
  const h = Math.floor((total % 86400) / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  if (total < 3600) return `${m}m ${pad(s)}s`
  return `${d > 0 ? `${d}d ` : ''}${pad(h)}h ${pad(m)}m`
}
