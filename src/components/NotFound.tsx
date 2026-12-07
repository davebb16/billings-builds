import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CtaButton } from '@/components/CtaButton'
import { trackAuditClick } from '@/lib/analytics'

export function NotFound() {
  return (
    <main className="flex min-h-svh items-center">
      <div className="section-container w-full pt-36 pb-24">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-red-500">404</p>
        <h1 className="font-display font-semibold tracking-tight leading-[0.95] text-white text-[clamp(2.75rem,7vw,5.5rem)] max-w-4xl">
          This page is missing.
        </h1>
        <p className="mt-8 max-w-xl text-base sm:text-lg leading-relaxed text-zinc-400">
          The link may be old or mistyped. If your marketing feels like it's missing something
          too, we can help with that.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link to="/" className="w-full sm:w-auto">
            <CtaButton size="lg" className="w-full sm:w-auto px-8 py-5 text-sm">
              Back to Home
              <ArrowRight className="ml-2 h-4 w-4" />
            </CtaButton>
          </Link>
          <Link to="/free-audit" className="w-full sm:w-auto" onClick={() => trackAuditClick('not_found')}>
            <Button
              variant="outline"
              size="lg"
              className="w-full sm:w-auto border-white/15 bg-transparent px-8 py-5 text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white cursor-pointer"
            >
              Get a Free Audit
            </Button>
          </Link>
        </div>
      </div>
    </main>
  )
}
