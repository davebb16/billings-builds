import { createFileRoute } from '@tanstack/react-router'
import { SectionBadge } from '@/components/SectionBadge'
import { LeadForm } from '@/components/LeadForm'
import { pageHead } from '@/lib/site'

export const Route = createFileRoute('/start')({
  head: () =>
    pageHead({
      title: 'Book a Call | Kansas City Web Design | Billings Builds',
      description:
        'Book a call with our founder, or tell us about your project and we’ll get back to you within 24 hours. Websites, ads, and SEO. Based in Olathe, serving the Kansas City metro.',
      path: '/start',
    }),
  component: StartPage,
})

// Same layout as the live site's /free-audit page, with the Investment card above the form

function Investment() {
  return (
    <div className="rounded-2xl border border-red-500 bg-card p-6 sm:p-10">
      <h2 className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-red-400">Typical investment</h2>
      {/* Phones: the text shrinks with the screen so "Most sites run $1,500–$3,000," always fits on one line */}
      <p className="mt-3 font-display text-[min(1.5rem,calc((100vw-5.25rem)/14.5))] font-semibold leading-tight tracking-tight whitespace-nowrap text-white sm:text-3xl">
        Most sites run <span className="text-red-500">$1,500–$3,000</span>, <br/>with larger sites {' '}
        <span className="text-red-500">$6,000+</span>.
      </p>
      <p className="mt-5 leading-relaxed text-zinc-400">
      Every site is custom-designed and built from scratch. SEO and marketing planning is included, and is done specifically for your niche. Book a meeting below and we'll show you exactly how it works.
      </p>
    </div>
  )
}

function StartPage() {
  return (
    <main className="min-h-screen pt-[calc(8rem+var(--promo-h))] sm:pb-24">
      <div className="section-container">
        <div className="mx-auto max-w-2xl">
          <div className="mx-auto mb-12 max-w-xl text-center">
            <SectionBadge>Book a call</SectionBadge>
            <h1 className="max-sm:leading-[1.12] font-display text-[1.875rem] sm:text-6xl font-semibold text-white tracking-tight leading-none mb-5">
            Let’s Talk About Your Website
            </h1>
            <p className="text-zinc-400 text-lg leading-relaxed">
            Tell us a bit about your company, and we'll put together a custom plan for your lead-generating website.
            </p>
          </div>

          <div className="mb-6">
            <Investment />
          </div>

          <LeadForm initialType="audit" location="contact_page" submitLabel="Next: Pick a Time" bookCall />
        </div>
      </div>
    </main>
  )
}
