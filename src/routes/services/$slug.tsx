import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ArrowDown, ArrowRight, ChevronRight } from 'lucide-react'
import { CtaButton } from '@/components/CtaButton'
import { SectionBadge } from '@/components/SectionBadge'
import { ServiceImage } from '@/components/ServiceImage'
import { StatTile } from '@/components/StatTile'
import { LeadForm } from '@/components/LeadForm'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { getService, type Service } from '@/lib/services'
import { trackAuditClick } from '@/lib/analytics'
import { isLeadFormType } from '@/lib/leadForms'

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
                serviceType: page.eyebrow ?? title,
                provider: { '@id': 'https://billingsbuilds.com/#business' },
                areaServed: { '@type': 'Country', name: 'United States' },
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://billingsbuilds.com/' },
                  { '@type': 'ListItem', position: 2, name: title, item: url },
                ],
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
  const { icon: Icon, title, page, image } = service

  return (
    <section className="relative overflow-hidden border-b border-white/8 bg-background dot-texture pt-[calc(7rem+var(--promo-h))] pb-16 sm:pt-[calc(8rem+var(--promo-h))] sm:pb-28">
      {/* Phones: red label, headline + intro, a smaller graphic, then the button (no breadcrumb; Google
          still gets it from the JSON-LD). lg: everything on the left, graphic on the right */}
      <div className="section-container relative grid gap-6 sm:gap-8 lg:grid-cols-[1.05fr_1fr] lg:content-center lg:gap-x-16 lg:gap-y-0">
        <nav aria-label="Breadcrumb" className="hidden sm:block lg:col-start-1 lg:row-start-1 lg:mb-8 lg:self-end">
          <ol className="flex items-center gap-1.5 text-sm text-zinc-500">
            <li>
              <Link to="/services" className="hover:text-white transition-colors">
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

        <div className="flex items-center gap-2.5 sm:gap-3 lg:col-start-1 lg:row-start-2 lg:mb-6">
          <span className="flex h-7 w-7 items-center justify-center rounded-md border border-red-500/30 bg-red-500/10 text-red-500 sm:h-8 sm:w-8 sm:rounded-lg">
            <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </span>
          <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.15em] text-red-500 sm:text-xs sm:tracking-[0.2em]">
            {page.eyebrow ?? title}
          </span>
        </div>

        <div className="lg:col-start-1 lg:row-start-3">
          <h1 className="max-sm:leading-[1.12] font-display font-semibold tracking-tight leading-[0.95] text-balance text-white text-[clamp(2rem,6vw,4.75rem)] lg:text-[clamp(2.125rem,4.1vw,4rem)]">
            {page.headline}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-400 sm:mt-6 sm:text-lg">{page.intro}</p>
        </div>

        <div className="mx-auto w-11/12 sm:w-full lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:self-center">
          <ServiceImage image={image} variant="plain" priority className="w-full" />
        </div>

        <a
          href="#get-started"
          className="inline-block w-full sm:w-auto sm:justify-self-start lg:col-start-1 lg:row-start-4 lg:mt-10 lg:self-start"
          onClick={() => trackAuditClick('service_hero')}
        >
          <CtaButton size="lg" className="w-full sm:w-auto px-8 py-6 text-base">
            Get Started
            <ArrowRight className="ml-2 h-4 w-4" />
          </CtaButton>
        </a>
      </div>
    </section>
  )
}

function StatsSection({ service }: { service: Service }) {
  const { stats, statsDetail } = service.page
  if (!stats?.length) return null

  return (
    <section className="py-20 sm:py-24 border-t border-white/5">
      <div className="section-container">
        <SectionBadge>By the numbers</SectionBadge>
        <h2 className="max-sm:leading-[1.12] font-display text-[1.875rem] sm:text-5xl font-semibold text-white tracking-tight leading-none mb-14">
          {service.page.statsHeading ?? 'The way people search has changed'}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <StatTile key={stat.label} stat={stat} />
          ))}
        </ul>
        {statsDetail && (
          <div className="mt-16 grid gap-8 border-t border-white/10 pt-16 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <h3 className="max-sm:leading-[1.12] font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight leading-none">
              {statsDetail.heading}
            </h3>
            <div className="space-y-5 text-lg leading-relaxed text-zinc-400">
              {statsDetail.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

function FaqSection({ service }: { service: Service }) {
  return (
    <section className="py-24 sm:py-32 border-t border-white/5 bg-card">
      <div className="section-container grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div>
          <SectionBadge>FAQ</SectionBadge>
          <h2 className="max-sm:leading-[1.12] font-display text-[1.875rem] sm:text-5xl font-semibold text-white tracking-tight leading-none">
            Common Questions
          </h2>
          <p className="mt-6 max-w-sm text-lg leading-relaxed text-zinc-400">
          Answers to the our most frequent questions. Have 
  another question? Send it below and talk it 
  over with an expert.
          </p>
          {/* Scrolls to this page's Get Started form */}
          <a
            href="#get-started"
            onClick={() => trackAuditClick('service_page')}
            className="group mt-6 inline-flex items-center font-medium text-red-500 hover:text-red-400"
          >
            Ask us a question
            <ArrowDown className="ml-1 h-4 w-4 transition-transform group-hover:translate-y-0.5" />
          </a>
        </div>
        <Accordion type="single" collapsible className="border-t border-white/10">
          {service.page.faqs.map(({ question, answer, link, sources }) => (
            <AccordionItem key={question} value={question} className="border-white/10">
              <AccordionTrigger className="py-6 font-display text-lg font-medium text-white hover:no-underline hover:text-red-500 cursor-pointer">
                {question}
              </AccordionTrigger>
              <AccordionContent className="pb-6 text-base leading-relaxed text-zinc-400">
                {answer}
                {sources && (
                  <span className="mt-3 block text-xs text-zinc-500">
                    Sources:{' '}
                    {sources.map(({ label, url }, i) => (
                      <span key={url}>
                        {i > 0 && ', '}
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline-offset-4 hover:text-white hover:underline"
                        >
                          {label}
                        </a>
                      </span>
                    ))}
                  </span>
                )}
                {link && (
                  <Link
                    to="/services/$slug"
                    params={{ slug: link.slug }}
                    className="group mt-3 flex w-fit items-center font-medium text-red-500 hover:text-red-400"
                  >
                    {link.label}
                    <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                )}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}

function GetStartedSection({ service }: { service: Service }) {
  return (
    <section id="get-started" className="scroll-mt-24 pt-24 sm:py-32 border-t border-white/5">
      <div className="section-container grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <SectionBadge>{service.title}</SectionBadge>
          <h2 className="max-sm:leading-[1.12] font-display text-[1.875rem] sm:text-5xl font-semibold text-white tracking-tight leading-none">
            Get Started
          </h2>
          <p className="mt-6 max-w-md text-zinc-400 leading-relaxed">
            Leave your information and we'll get in touch to show you what we offer and see if we can help you grow faster.
          </p>
        </div>
        {/* Full-bleed band on phones (no side padding, square corners), rounded card from sm up */}
        <div className="-mx-4 rounded-none border-x-0 sm:mx-0 sm:border-x glass-card border-white/8 p-6 sm:rounded-3xl sm:p-10">
          <LeadForm
            initialType={isLeadFormType(service.slug) ? service.slug : 'audit'}
            location="service_page"
            submitLabel="Get Started"
          />
        </div>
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
      <StatsSection service={service} />
      <FaqSection service={service} />
      <GetStartedSection service={service} />
    </main>
  )
}
