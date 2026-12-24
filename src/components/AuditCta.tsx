import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { CtaButton } from '@/components/CtaButton'
import { trackStartClick } from '@/lib/analytics'

/** Closing call-to-action card on the About page (its original design). Links to /start, which replaced /free-audit */
export function AuditCta() {
  return (
    <section className="sm:border-t sm:border-white/5 sm:py-32">
      <div className="section-container">
        {/* Phones: a full-bleed band (no side or vertical padding, square corners). sm and up: a rounded card */}
        <div className="relative -mx-4 overflow-hidden rounded-none border-y border-border bg-card px-6 py-16 text-center sm:mx-0 sm:rounded-3xl sm:border sm:p-20">
          <div className="relative z-10">
            
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold text-white mb-5 max-w-2xl mx-auto">
              Are you ready to scale your business?
            </h2>
            <p className="text-zinc-400 text-base mb-10 max-w-xl mx-auto leading-relaxed">
              We'll review your website and online marketing strategy, and get
              back to you with a custom plan to grow your business. 
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
              <CtaButton asChild size="lg" className="w-full sm:w-auto px-10 py-5 text-sm">
                <Link to="/start" onClick={() => trackStartClick('audit_cta')}>
                  I'm Ready
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </CtaButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
