import { Link } from '@tanstack/react-router'
import { ArrowRight, CalendarDays, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CtaButton } from '@/components/CtaButton'
import { BOOKING_URL, CONTACT_PHONE, CONTACT_PHONE_HREF } from '@/lib/contactInfo'
import { trackBookClick, trackCallClick, trackStartClick } from '@/lib/analytics'
import { isLiveUrl } from '@/lib/utils'

/** Closing call to action at the bottom of most pages */
export function StartCta() {
  return (
    <section className="sm:border-t sm:border-white/5 sm:py-32">
      <div className="section-container">
        {/* Phones: a full-bleed band (no side padding, square corners). sm and up: a rounded card */}
        <div className="relative -mx-4 overflow-hidden rounded-none border-y border-border bg-card px-6 py-16 sm:mx-0 sm:rounded-3xl sm:border sm:p-20">
          <div aria-hidden="true" className="dot-texture absolute inset-0 opacity-60" />
          <div className="relative grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <h2 className="font-display text-4xl font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl">
              Let's build something <span className="text-red-500">worth showing off.</span>
            </h2>
            <div>
              <p className="mb-8 text-base leading-relaxed text-zinc-400 sm:text-lg">
                Tell us about your business and what you need. We'll get back to you within 24 hours.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <CtaButton asChild size="lg" className="w-full px-8 py-5 text-sm sm:w-auto">
                  <Link to="/start" onClick={() => trackStartClick('start_cta')}>
                    Start a Project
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
              {isLiveUrl(BOOKING_URL) && (
                <a
                  href={BOOKING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackBookClick('start_cta')}
                  className="mt-5 inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white"
                >
                  <CalendarDays className="h-4 w-4 text-red-500" aria-hidden="true" />
                  Or book a call on our calendar
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
