import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { PROMO, PROMO_END_MS } from '@/lib/promo'
import { trackStartClick } from '@/lib/analytics'
import { cn } from '@/lib/utils'

// Offer bar under the Navbar (rendered inside the fixed header, same width as the nav) while
// PROMO.active. --promo-h (App.css) is the room it takes: its height plus the gap above it. Page
// heroes add it to their top padding. Light in light mode on every page, the dark home hero included (--promo-bg). Slightly see-through, with no backdrop-blur on purpose: over the
// animated starfield Chrome re-blurs it every frame, a flicker risk (same as the nav). Don't go below 88% opacity: the red link is
// already under AA contrast while a white card is behind it. No dismiss button: it shows until the deadline (the <head>
// script added in vite.config.ts hides it after that and gives the space back).
// The countdown only renders after mount, so the prerendered HTML always matches the first render.
export function PromoBar() {
  const now = useNow()

  useEffect(() => {
    if (now !== null && now >= PROMO_END_MS) document.documentElement.setAttribute('data-promo-expired', '')
  }, [now])

  if (!PROMO.active) return null

  // "Ends in 3 Days" (live; hidden from screen readers, the sr-only sentence says when it ends)
  // Phones leave the seconds off in the last day ("Ends in 5h 12m") so the bar stays one line
  const live = now !== null && now < PROMO_END_MS
  // Desktop: the time in bold. Phones: plain, matching the rest of the line
  const countdown = (seconds: boolean, bold: boolean) =>
    live ? (
      <>
        Ends in{' '}
        <span className={cn('tabular-nums', bold && 'font-semibold text-white')}>{formatLeft(PROMO_END_MS - now, seconds)}</span>
      </>
    ) : null

  return (
      <aside
        aria-label="Offer"
        className="promo-bar relative mt-2 h-[calc(var(--promo-h)-0.5rem)] rounded-2xl border border-white/8 bg-(--promo-bg) text-[0.625rem] text-zinc-200 min-[375px]:text-[0.6875rem] shadow-soft min-[400px]:text-[0.75rem] md:text-[0.9375rem]"
      >
        {/* One line everywhere, no badges or flashing. Desktop: offer on the left, countdown + Claim on
            the right. Phones: "$500 off website projects · Ends in 3 Days" on the left, Claim on the right */}
        <div className="flex h-full items-center justify-between gap-1.5 whitespace-nowrap pr-1.5 pl-3 leading-snug md:gap-3 md:px-6">
          <p className="flex min-w-0 items-center gap-x-[0.3em]">
            <span className="font-medium text-white md:hidden">{PROMO.short}</span>
            <span className="hidden md:inline">
              <span className="font-medium text-white">{PROMO.label}</span> {PROMO.text} {PROMO.deadline}
            </span>
            <span className="sr-only"> Ends {PROMO.endsAtLabel}.</span>
            {live && (
              <span className="font-medium text-white md:hidden" aria-hidden="true">
                <span className="mx-[0.2em]">·</span>
                {countdown(false, false)}
              </span>
            )}
          </p>
          <p className="flex items-center gap-x-[0.3em]">
            {live && (
              <span className="hidden text-zinc-400 md:inline" aria-hidden="true">
                {countdown(true, true)}.
              </span>
            )}
            <Link
              to="/start"
              onClick={() => trackStartClick('promo_banner')}
              className={cn(
                'group inline-flex shrink-0 items-center font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500',
                // Phones: a small red button (it replaces the sticky Book a Call bar while the offer runs)
                'rounded-lg bg-red-600 px-2 py-1.5 text-on-red hover:bg-red-700',
                // Desktop: an inline red link
                'md:ml-[0.2em] md:rounded-none md:bg-transparent md:p-0 md:text-red-500 md:hover:bg-transparent md:hover:underline md:hover:underline-offset-4',
              )}
            >
              Claim
              {/* Phones: nudged up, since at that size the font's letters sit above the middle of their line */}
              <ChevronRight className="h-[1em] w-[1em] -translate-y-[0.12em] transition-transform md:translate-y-0 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </p>
        </div>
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

/** "3 Days" while a full day or more is left; under a day "05h 12m 09s" (or "5h 12m" without seconds,
 *  minutes rounded up so it never shows 0m while time is left) */
function formatLeft(ms: number, seconds = true) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const d = Math.floor(total / 86400)
  if (d > 0) return `${d} ${d === 1 ? 'Day' : 'Days'}`
  if (!seconds) {
    const mins = Math.ceil(total / 60)
    return `${Math.floor(mins / 60)}h ${mins % 60}m`
  }
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `${pad(h)}h ${pad(m)}m ${pad(s)}s`
}
