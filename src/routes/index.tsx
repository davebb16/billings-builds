import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { CtaButton } from '@/components/CtaButton'
import { SectionBadge } from '@/components/SectionBadge'
import { SpaceBackground } from '@/components/SpaceBackground'
import { AuditCta } from '@/components/AuditCta'
import { services } from '@/lib/services'
import { ServiceCard } from '@/components/ServiceCard'
import { trackAuditClick } from '@/lib/analytics'

const TITLE = 'Billings Builds | Websites, SEO & Ads for Small Businesses'
const DESCRIPTION =
  'Hand-built websites, Google & AI search optimization, and ads for small businesses. Get a free audit of what your online marketing is missing.'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: 'description', content: DESCRIPTION },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
      { property: 'og:url', content: 'https://billingsbuilds.com/' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: TITLE },
      { name: 'twitter:description', content: DESCRIPTION },
    ],
    links: [{ rel: 'canonical', href: 'https://billingsbuilds.com/' }],
  }),
  component: HomePage,
})

// ─── Data ────────────────────────────────────────────────────────────────────

const steps = [
  {
    title: 'Free audit',
    description: "We review your website, Google presence, and ads, then show you what's missing. No charge.",
  },
  {
    title: 'Plan',
    description: 'We send a written plan with scope and price. Nothing gets built until you sign off.',
  },
  {
    title: 'Build & launch',
    description: 'We build the site and campaigns, you review, and we go live. Usually a few weeks.',
  },
  {
    title: 'Grow',
    description: 'Monthly reports show where new customers came from. We keep tuning what works.',
  },
]

const differentiators = [
  {
    title: 'Built by people',
    description:
      'Every site is designed and written for your business. No template with your logo swapped in.',
  },
  {
    title: 'Measured in customers',
    description:
      'We track calls, form fills, and bookings back to their source, so the report shows what each channel actually brought in.',
  },
  {
    title: 'One point of contact',
    description:
      'You talk to the people doing the work. No ticket queue, no account manager relay.',
  },
]

// ─── Sections ────────────────────────────────────────────────────────────────

function HeroSection() {
  return (
    <section className="relative min-h-svh flex flex-col justify-center overflow-hidden">
      <SpaceBackground />

      <div className="section-container relative z-10 w-full pt-36 pb-16 sm:pb-24 flex flex-col items-center text-center">

        <h1 className="font-display font-semibold tracking-tight leading-[0.92] text-white text-[clamp(3rem,10vw,5.5rem)] max-w-6xl mx-auto">
          What's your online
          <br />
          marketing <span className="text-red-500">missing</span>?
        </h1>

        <div className="mt-10 sm:mt-12 flex flex-col items-center gap-10">
          <p className="text-base sm:text-lg text-zinc-400 max-w-3xl mx-auto leading-relaxed">
          Maybe it's your Google ranking, how you show up in AI search, your
  website, or your ads. <br/> We'll find what's costing you customers for free,
  then help you fix it.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Link to="/contact" className="w-full sm:w-auto" onClick={() => trackAuditClick('hero')}>
              <CtaButton size="lg" className="w-full sm:w-auto px-8 py-5 text-sm">
Find My Missing Piece               <ArrowRight className="ml-2 h-4 w-4" />
              </CtaButton>
            </Link>
            
          </div>
        </div>

      </div>
    </section>
  )
}

function ServicesSection() {
  return (
    <section id="services" className="py-24 sm:py-32 border-t border-white/5 scroll-mt-20">
      <div className="section-container">
        <div className="mb-16 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionBadge>Services</SectionBadge>
            <h2 className="font-display text-4xl sm:text-6xl font-semibold text-white tracking-tight leading-none">
              What we do
            </h2>
          </div>
          <p className="text-zinc-400 text-base leading-relaxed max-w-md">
            Four things, done well. Take one or take all of them. They work best together.
          </p>
        </div>

        <ul className="grid gap-4 md:grid-cols-2">
          {services.map((service, i) => (
            <li key={service.slug}>
              <ServiceCard service={service} index={i} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function ProcessSection() {
  return (
    <section className="py-24 sm:py-32 border-t border-white/5">
      <div className="section-container">
        <SectionBadge>Process</SectionBadge>
        <h2 className="font-display text-4xl sm:text-6xl font-semibold text-white tracking-tight leading-none mb-16">
          How it works
        </h2>

        <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {steps.map(({ title, description }, i) => (
            <li key={title} className="relative pt-8 border-t-2 border-white/10 first:border-red-500">
              <span className="absolute -top-3 left-0 bg-background pr-3 font-display text-sm text-zinc-500">
                Step {i + 1}
              </span>
              <h3 className="font-display text-xl font-medium text-white mb-2">{title}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function WhySection() {
  return (
    <section className="py-24 sm:py-32 border-t border-white/5">
      <div className="section-container">
        <SectionBadge>Why Billings Builds</SectionBadge>
        <h2 className="font-display text-3xl sm:text-5xl font-medium text-white tracking-tight leading-tight max-w-4xl mb-16">
          Big agencies hand you a template and an account manager. We build it by hand and
          stick around until it brings in <span className="text-red-500">customers</span>.
        </h2>

        <div className="grid gap-10 md:grid-cols-3">
          {differentiators.map(({ title, description }) => (
            <div key={title}>
              <h3 className="font-display text-lg font-medium text-white mb-3">{title}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function HomePage() {
  return (
    <main>
      <HeroSection />
      <ServicesSection />
      <ProcessSection />
      <WhySection />
      <AuditCta />
    </main>
  )
}
