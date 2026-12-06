import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ArrowRight, Check, ChevronRight } from 'lucide-react'
import { CtaButton } from '@/components/CtaButton'
import { SectionBadge } from '@/components/SectionBadge'
import { ServiceCard } from '@/components/ServiceCard'
import { AuditCta } from '@/components/AuditCta'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { getService, services, type Service } from '@/lib/services'
import { trackAuditClick } from '@/lib/analytics'

export const Route = createFileRoute('/services/$slug')({
  loader: ({ params }) => {
    const service = getService(params.slug)
    if (!service) throw notFound()
    return service
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const { slug, title, page } = loaderData
    const url = `https://billingsbuilds.com/services/${slug}`
    return {
      meta: [
        { title: page.metaTitle },
        { name: 'description', content: page.metaDescription },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: page.metaTitle },
        { property: 'og:description', content: page.metaDescription },
        { property: 'og:url', content: url },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: page.metaTitle },
        { name: 'twitter:description', content: page.metaDescription },
        {
          'script:ld+json': {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Service',
                name: title,
                description: page.metaDescription,
                url,
                provider: { '@id': 'https://billingsbuilds.com/#business' },
              },
              {
                '@type': 'FAQPage',
                mainEntity: page.faqs.map(({ question, answer }) => ({
                  '@type': 'Question',
                  name: question,
                  acceptedAnswer: { '@type': 'Answer', text: answer },
                })),
              },
            ],
          },
        },
      ],
      links: [{ rel: 'canonical', href: url }],
    }
  },
  component: ServicePage,
})

// ─── Sections ────────────────────────────────────────────────────────────────

function ServiceHero({ service }: { service: Service }) {
  const { icon: Icon, title, page } = service

  return (
    <section className="pt-36 pb-20 sm:pb-28">
      <div className="section-container">
        <nav aria-label="Breadcrumb" className="mb-10">
          <ol className="flex items-center gap-1.5 text-sm text-zinc-500">
            <li>
              <Link to="/" hash="services" className="hover:text-white transition-colors">
                Services
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li aria-current="page" className="text-zinc-300">
              {title}
            </li>
          </ol>
        </nav>

        <div className="flex items-center gap-3 mb-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-500">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-red-500">
            {title}
          </span>
        </div>

        <h1 className="font-display font-semibold tracking-tight leading-[0.95] text-white text-[clamp(2.75rem,7vw,5.5rem)] max-w-5xl">
          {page.headline}
        </h1>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <p className="text-base sm:text-lg text-zinc-400 max-w-2xl leading-relaxed">
            {page.intro}
          </p>
          <Link to="/contact" className="w-full sm:w-auto" onClick={() => trackAuditClick('service_hero')}>
            <CtaButton size="lg" className="w-full sm:w-auto px-8 py-5 text-sm">
              Schedule a Free Audit
              <ArrowRight className="ml-2 h-4 w-4" />
            </CtaButton>
          </Link>
        </div>
      </div>
    </section>
  )
}

function IncludedSection({ service }: { service: Service }) {
  return (
    <section className="py-24 sm:py-32 border-t border-white/5">
      <div className="section-container">
        <SectionBadge>What's included</SectionBadge>
        <h2 className="font-display text-4xl sm:text-5xl font-semibold text-white tracking-tight leading-none mb-16">
          What you get
        </h2>

        <ol className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {service.page.included.map(({ title, description }, i) => (
            <li key={title} className="border-t border-white/10 pt-6">
              <span className="font-display text-sm text-zinc-600">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-3 font-display text-xl font-medium text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function GoodFitSection({ service }: { service: Service }) {
  return (
    <section className="py-24 sm:py-32 border-t border-white/5">
      <div className="section-container grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionBadge>Is this for you?</SectionBadge>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-white tracking-tight leading-none">
            A good fit if…
          </h2>
        </div>
        <ul className="divide-y divide-white/10 border-y border-white/10">
          {service.page.goodFit.map((item) => (
            <li key={item} className="flex items-start gap-4 py-5 text-zinc-300">
              <Check className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function FaqSection({ service }: { service: Service }) {
  return (
    <section className="py-24 sm:py-32 border-t border-white/5">
      <div className="section-container grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div>
          <SectionBadge>FAQ</SectionBadge>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-white tracking-tight leading-none">
            Questions
          </h2>
        </div>
        <Accordion type="single" collapsible className="border-t border-white/10">
          {service.page.faqs.map(({ question, answer }) => (
            <AccordionItem key={question} value={question} className="border-white/10">
              <AccordionTrigger className="py-6 font-display text-lg font-medium text-white hover:no-underline hover:text-red-500 cursor-pointer">
                {question}
              </AccordionTrigger>
              <AccordionContent className="pb-6 text-base leading-relaxed text-zinc-400">
                {answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}

function OtherServicesSection({ service }: { service: Service }) {
  return (
    <section className="py-24 sm:py-32 border-t border-white/5">
      <div className="section-container">
        <SectionBadge>More services</SectionBadge>
        <h2 className="font-display text-4xl sm:text-5xl font-semibold text-white tracking-tight leading-none mb-12">
          They work best together
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {services.map((other, i) =>
            other.slug === service.slug ? null : (
              <li key={other.slug}>
                <ServiceCard service={other} index={i} compact />
              </li>
            ),
          )}
        </ul>
      </div>
    </section>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function ServicePage() {
  const service = Route.useLoaderData()

  return (
    <main>
      <ServiceHero service={service} />
      <IncludedSection service={service} />
      <GoodFitSection service={service} />
      <FaqSection service={service} />
      <OtherServicesSection service={service} />
      <AuditCta />
    </main>
  )
}
