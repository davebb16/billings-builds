import { Link } from '@tanstack/react-router'
import { ArrowRight, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CtaButton } from '@/components/CtaButton'
import { CONTACT_PHONE, CONTACT_PHONE_HREF } from '@/lib/contactInfo'
import { trackCallClick, trackStartClick } from '@/lib/analytics'

/** Closing call to action at the bottom of most pages */
export function StartCta() {
  return (
    <section className="sm:border-t sm:border-white/5 sm:py-32">
      <div className="section-container">
        {/* Phones: a full-bleed band (no side padding, square corners). sm and up: a rounded card */}
        <div className="relative -mx-4 overflow-hidden rounded-none border-y border-border bg-card px-6 py-16 sm:mx-0 sm:rounded-3xl sm:border sm:p-20">
          <div aria-hidden="true" className="dot-texture absolute inset-0 opacity-60" />
          <div className="relative grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <h2 className="max-sm:leading-[1.12] font-display text-[1.875rem] font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl">
              Let's build something <span className="text-red-500">worth showing off.</span>
            </h2>
            <div>
              <p className="mb-8 text-base leading-relaxed text-zinc-400 sm:text-lg">
                Book a call with our founder. We'll talk through your business and what a premium website could do for it.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <CtaButton asChild size="lg" className="w-full px-8 py-5 text-sm sm:w-auto">
                  <Link to="/start" onClick={() => trackStartClick('start_cta')}>
                    Book a Call
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                  </Link>
                </CtaButton>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="w-full border-white/15 bg-transparent px-8 py-5 text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white sm:w-auto"
                >
                  <a href={CONTACT_PHONE_HREF} onClick={() => trackCallClick('start_cta')}>
                    <Phone className="mr-2 h-4 w-4" aria-hidden="true" />
                    {CONTACT_PHONE}
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
