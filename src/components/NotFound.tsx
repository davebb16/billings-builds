import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CtaButton } from '@/components/CtaButton'
import { trackStartClick } from '@/lib/analytics'

export function NotFound() {
  return (
    <main className="flex min-h-svh items-center">
      <div className="section-container w-full pt-[calc(9rem+var(--promo-h))] pb-24">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-red-500">404</p>
        <h1 className="max-sm:leading-[1.12] max-w-4xl font-display text-[clamp(2.125rem,7vw,5.5rem)] font-semibold leading-[0.95] tracking-tight text-white">
          This page is missing.
        </h1>
        <p className="mt-8 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
          The link may be old or mistyped. Head back home, or tell us about your project.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <CtaButton asChild size="lg" className="w-full px-8 py-5 text-sm sm:w-auto">
            <Link to="/">
              Back to Home
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Link>
          </CtaButton>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="w-full border-white/15 bg-transparent px-8 py-5 text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white sm:w-auto"
          >
            <Link to="/start" onClick={() => trackStartClick('not_found')}>
              Book a Call
            </Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
