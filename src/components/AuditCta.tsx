import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { CtaButton } from '@/components/CtaButton'
import { trackAuditClick } from '@/lib/analytics'

/** Closing "free audit" call-to-action card used at the bottom of most pages */
export function AuditCta() {
  return (
    <section className="py-24 sm:py-32 border-t border-white/5">
      <div className="section-container">
        <div className="relative rounded-3xl overflow-hidden px-6 py-16 sm:p-20 text-center bg-card border border-border">
          <div className="relative z-10">
            
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white  mb-5 max-w-2xl mx-auto">
              Are you ready to scale your business?
            </h2>
            <p className="text-zinc-400 text-base mb-10 max-w-xl mx-auto leading-relaxed">
              We'll review your website and online marketing strategy, and get
              back to you with a custom plan to grow your business. 
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
              <Link to="/free-audit" className="w-full sm:w-auto" onClick={() => trackAuditClick('audit_cta')}>
                <CtaButton size="lg" className="w-full sm:w-auto px-10 py-5 text-sm">
                  I'm Ready
                  <ArrowRight className="ml-2 h-4 w-4" />
                </CtaButton>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
