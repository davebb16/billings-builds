import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { CtaButton } from '@/components/CtaButton'
import { trackStartClick } from '@/lib/analytics'

/**
 * Closing call-to-action card on the homepage and About page: heading tied to the hero line, what happens on
 * the call, and one Book a Call button (→ /start)
 */
export function AuditCta() {
  return (
    <section className="sm:border-y sm:border-white/10 sm:py-32">
      {/* Lines above and below from sm up (on phones the full-bleed card has its own) */}
      <div className="section-container">
        {/* Phones: a full-bleed band (no side or vertical padding, square corners). sm and up: a rounded card */}
        <div className="relative -mx-4 overflow-hidden rounded-none border-y border-border bg-card px-6 py-16 text-center sm:mx-0 sm:rounded-3xl sm:border sm:p-20 sm:shadow-soft">
          <div className="relative z-10">
            <h2 className="max-sm:leading-[1.12] mx-auto max-w-3xl text-3xl font-bold text-white sm:text-5xl md:text-6xl">
              Ready for a website as good as your work?
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              Book a free call with an expert. We'll look at your current site, talk through your business, and show
              you what we'd build.
            </p>
            <div className="mt-10 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
              <CtaButton asChild size="lg" className="w-full px-10 py-5 text-sm sm:w-auto">
                <Link to="/start" onClick={() => trackStartClick('audit_cta')}>
                  Book a Call
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </CtaButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
