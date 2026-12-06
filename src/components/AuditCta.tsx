import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CtaButton } from '@/components/CtaButton'
import { trackAuditClick, trackEmailClick } from '@/lib/analytics'

/** Closing "free audit" call-to-action card used at the bottom of most pages */
export function AuditCta() {
  return (
    <section className="py-24 sm:py-32 border-t border-white/5">
      <div className="section-container">
        <div className="violet-glow relative rounded-3xl overflow-hidden p-12 sm:p-16 text-center bg-card border border-border">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(oklch(1_0_0/0.04)_1px,transparent_1px)] bg-size-[24px_24px]"
          />
          <div className="relative z-10">
            <p className="text-zinc-500 font-medium text-xs tracking-widest uppercase mb-5">
              Free audit
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight mb-5 max-w-2xl mx-auto">
              Ready to find out what's <span className="accent-gradient-text">missing?</span>
            </h2>
            <p className="text-zinc-500 text-base mb-10 max-w-lg mx-auto leading-relaxed">
              Tell us about your business. We'll review your website and online presence, come
              back with a plan, and you decide if it makes sense.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
              <Link to="/contact" className="w-full sm:w-auto" onClick={() => trackAuditClick('audit_cta')}>
                <CtaButton size="lg" className="w-full sm:w-auto px-10 py-5 text-sm">
                  Schedule a Free Audit
                  <ArrowRight className="ml-2 h-4 w-4" />
                </CtaButton>
              </Link>
              <a
                href="mailto:dbillings100@gmail.com"
                className="w-full sm:w-auto"
                onClick={() => trackEmailClick('audit_cta')}
              >
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto border-white/12 text-zinc-400 hover:text-white hover:bg-white/5 hover:border-white/20 font-medium px-10 py-5 text-sm cursor-pointer bg-transparent"
                >
                  Email Us
                </Button>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
