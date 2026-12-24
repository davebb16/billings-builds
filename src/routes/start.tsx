import { createFileRoute } from '@tanstack/react-router'
import { CalendarDays, Check, Mail, Phone } from 'lucide-react'
import { PageHero } from '@/components/PageHero'
import { StartForm } from '@/components/StartForm'
import { pageHead } from '@/lib/site'
import { BOOKING_URL, CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from '@/lib/contactInfo'
import { trackBookClick, trackCallClick, trackEmailClick } from '@/lib/analytics'
import { isLiveUrl } from '@/lib/utils'

export const Route = createFileRoute('/start')({
  head: () =>
    pageHead({
      title: 'Start a Project | Billings Builds',
      description:
        'Tell us about your business and what you need: a new website, ads, or SEO. We’ll get back to you within 24 hours. Based in Olathe, serving the Kansas City metro.',
      path: '/start',
    }),
  component: StartPage,
})

const steps = [
  'Schedule a meeting with our founder.',
  "He will discuss your needs, explain what we do, and see if we are a good fit.",
  'We get to work right away. We handle planning, design, copy, and development.',
  'Your new site goes live by the date agreed upon, with good communication every step of the way.',
]

function Investment() {
  return (
    <div className="rounded-2xl border border-red-500/60 bg-card p-6 sm:p-8">
      <h2 className="font-display text-xl font-medium text-white">Typical Investment</h2>
      <p className="mt-4 text-zinc-400">
        Projects start at <span className="font-semibold text-white">$1,500</span>. Most land closer to{' '}
        <span className="font-semibold text-white">$4,000</span>.
      </p>
      <ul className="mt-5 space-y-3">
        {[
          'Every site is custom, designed and built from scratch for your business.',
          'Planning is included. We map out your pages and content with you before we build.',
        ].map((point) => (
          <li key={point} className="flex gap-3 text-zinc-300">
            <Check className="mt-1 h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
            {point}
          </li>
        ))}
      </ul>
    </div>
  )
}

function HowItWorks() {
  return (
    <div className="glass-card rounded-2xl p-6 sm:p-8">
      <h2 className="mb-5 font-display text-xl font-medium text-white">Next Steps</h2>
      <ol className="space-y-4">
        {steps.map((step, i) => (
          <li key={step} className="flex gap-4 text-zinc-400">
            <span className="font-display text-sm font-semibold tabular-nums text-red-500">
              {String(i + 1).padStart(2, '0')}
            </span>
            {step}
          </li>
        ))}
      </ol>
    </div>
  )
}

function StartPage() {
  return (
    <main>
      <PageHero
        eyebrow="Start a project"
        title={
          <>
            Level up your <span className="text-red-500">online presence</span>.
          </>
        }
        aside={<HowItWorks />}
        className="pb-12 sm:pb-16"
      />

      <section className="py-12 sm:py-20">
        <div className="section-container">
          <div className="mx-auto max-w-4xl space-y-6">
            <Investment />

            {/* Full-bleed band on phones, rounded card from sm up */}
            <div className="glass-card -mx-4 rounded-none border-x-0 p-6 sm:mx-0 sm:rounded-3xl sm:border-x sm:p-10">
              <StartForm />
            </div>

            <div className="pt-6">
              <h2 className="mb-4 font-display text-xl font-medium text-white">Rather talk now?</h2>
              <ul className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8">
                {isLiveUrl(BOOKING_URL) && (
                  <li>
                    <a
                      href={BOOKING_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackBookClick('start_page')}
                      className="flex items-center gap-3 font-medium text-white transition-colors hover:text-red-400"
                    >
                      <CalendarDays className="h-4 w-4 text-red-500" aria-hidden="true" />
                      Book a call
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                )}
                <li>
                  <a
                    href={CONTACT_PHONE_HREF}
                    onClick={() => trackCallClick('start_page')}
                    className="flex items-center gap-3 text-zinc-300 transition-colors hover:text-white"
                  >
                    <Phone className="h-4 w-4 text-red-500" aria-hidden="true" />
                    {CONTACT_PHONE}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    onClick={() => trackEmailClick('start_page')}
                    className="flex items-center gap-3 text-zinc-300 transition-colors hover:text-white"
                  >
                    <Mail className="h-4 w-4 text-red-500" aria-hidden="true" />
                    {CONTACT_EMAIL}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
