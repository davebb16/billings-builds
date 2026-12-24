import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { PROMO } from '@/lib/promo'
import { trackStartClick } from '@/lib/analytics'

// Sale bar pinned to the top of every page while PROMO.active. The spacer reserves its height
// in the page flow, so nothing sits underneath it. The Navbar moves down by the same amount (top-9).
export function PromoBar() {
  if (!PROMO.active) return null

  return (
    <>
      <div className="h-9" aria-hidden="true" />
      <Link
        to="/start"
        onClick={() => trackStartClick('promo_banner')}
        className="theme-dark group fixed inset-x-0 top-0 z-[60] flex h-9 items-center justify-center gap-2.5 border-b border-white/10 bg-zinc-900 px-4 text-xs text-zinc-300 transition-colors hover:bg-zinc-800 sm:text-sm"
      >
        <span className="truncate">
          <span className="font-medium text-red-400">{PROMO.label}</span>
          <span className="mx-2 text-zinc-600" aria-hidden="true">·</span>
          {PROMO.text}
        </span>
        <span className="hidden shrink-0 items-center gap-1 font-medium text-white underline decoration-white/30 underline-offset-4 transition-colors group-hover:decoration-white sm:inline-flex">
          Start a project
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-zinc-400 sm:hidden" aria-hidden="true" />
      </Link>
    </>
  )
}
