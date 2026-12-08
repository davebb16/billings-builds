import { createFileRoute } from '@tanstack/react-router'
import { SectionBadge } from '@/components/SectionBadge'
import { LeadForm } from '@/components/LeadForm'
import { isLeadFormType, type LeadFormType } from '@/lib/leadForms'

interface FreeAuditSearch {
  /** Preselect a questionnaire, e.g. /free-audit?service=google-meta-ads */
  service?: LeadFormType
}

export const Route = createFileRoute('/free-audit')({
  validateSearch: (search: Record<string, unknown>): FreeAuditSearch => ({
    service: isLeadFormType(search.service) ? search.service : undefined,
  }),
  head: () => ({
    meta: [
      { title: 'Free Marketing Audit | Billings Builds' },
      {
        name: 'description',
        content:
          'Get a free audit of your website, Google presence, and ads from Billings Builds. Tell us about your business and we respond within 24 hours.',
      },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: 'Free Marketing Audit | Billings Builds' },
      {
        property: 'og:description',
        content:
          'Get a free audit of your website, Google presence, and ads from Billings Builds. Tell us about your business and we respond within 24 hours.',
      },
      { property: 'og:url', content: 'https://billingsbuilds.com/free-audit' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: 'Free Marketing Audit | Billings Builds' },
      {
        name: 'twitter:description',
        content:
          'Get a free audit of your website, Google presence, and ads from Billings Builds.',
      },
    ],
    links: [{ rel: 'canonical', href: 'https://billingsbuilds.com/free-audit' }],
  }),
  component: FreeAuditPage,
})

// ─── Page ──────────────────────────────────────────────────────────────────────

function FreeAuditPage() {
  const { service } = Route.useSearch()

  return (
    <main className="min-h-screen pt-32 sm:pb-24">
      <div className="section-container">
        <div className="mx-auto max-w-2xl">
          <div className="mb-12 text-center">
            <SectionBadge>Free Marketing Audit</SectionBadge>
            <h1 className="font-display text-4xl sm:text-6xl font-semibold text-white tracking-tight leading-none mb-5">
              Find out what's costing you customers.
            </h1>
            <p className="text-zinc-400 text-lg leading-relaxed">
             After looking at how your business shows up online, we'll show you what's holding it back and give you a custom plan. You decide what makes sense.
            </p>

            
          </div>

          {/* Full-bleed band on phones, rounded card from sm up */}
          <div className="-mx-4 rounded-none border-x-0 sm:mx-0 sm:border-x glass-card border-white/8 p-6 sm:rounded-3xl sm:p-10">
            <LeadForm initialType={service ?? 'audit'} location="contact_page" />
          </div>
        </div>
      </div>
    </main>
  )
}
