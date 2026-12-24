import { Link } from '@tanstack/react-router'
import { ArrowRight, Check } from 'lucide-react'
import { CtaButton } from '@/components/CtaButton'
import { SectionBadge } from '@/components/SectionBadge'
import { ServiceImage } from '@/components/ServiceImage'
import { StatTile } from '@/components/StatTile'
import { FaqList } from '@/components/FaqList'
import { StartCta } from '@/components/StartCta'
import type { Service } from '@/lib/services'
import { getFaqGroup } from '@/lib/faqs'
import { trackStartClick } from '@/lib/analytics'

// ─── Sections ────────────────────────────────────────────────────────────────

function Hero({ service }: { service: Service }) {
  const { icon: Icon, page, image } = service

  return (
    <section className="relative overflow-hidden border-b border-white/8 bg-background pt-28 pb-16 sm:pt-36 sm:pb-24">
      <div aria-hidden="true" className="dot-texture absolute inset-0" />
      <div className="section-container relative grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16">
        <div>
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/30 bg-red-500/10 text-red-500">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-red-500">{page.eyebrow}</span>
          </div>
          <h1 className="font-display text-[clamp(2.25rem,6vw,4.75rem)] font-semibold leading-[0.95] tracking-tight text-white">
            {page.headline}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">{page.intro}</p>
          <CtaButton asChild size="lg" className="mt-10 w-full px-8 py-6 text-base sm:w-auto">
            <Link to="/start" onClick={() => trackStartClick('service_hero')}>
              Start a Project
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Link>
          </CtaButton>
        </div>
        <div className="mx-auto w-11/12 sm:w-full">
          <ServiceImage image={image} variant="plain" priority className="w-full" />
        </div>
      </div>
    </section>
  )
}

function Included({ service }: { service: Service }) {
  return (
    <section className="border-t border-white/5 py-20 sm:py-28">
      <div className="section-container grid gap-12 lg:grid-cols-[1fr_1.8fr] lg:gap-16">
        <div>
          <SectionBadge>What you get</SectionBadge>
          <h2 className="font-display text-4xl font-semibold leading-none tracking-tight text-white sm:text-5xl">
            What’s included
          </h2>
        </div>
        <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {service.page.included.map(({ title, text }) => (
            <li key={title} className="flex gap-4">
              <Check className="mt-1 h-5 w-5 shrink-0 text-red-500" aria-hidden="true" />
              <div>
                <h3 className="font-display text-lg font-medium text-white">{title}</h3>
                <p className="mt-1 leading-relaxed text-zinc-400">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Stats({ service }: { service: Service }) {
  const { stats, statsHeading, detail } = service.page

  return (
    <section className="border-t border-white/5 py-20 sm:py-28">
      <div className="section-container">
        <SectionBadge>By the numbers</SectionBadge>
        <h2 className="mb-14 font-display text-4xl font-semibold leading-none tracking-tight text-white sm:text-5xl">
          {statsHeading}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <StatTile key={stat.label} stat={stat} />
          ))}
        </ul>
        <div className="mt-16 grid gap-8 border-t border-white/10 pt-16 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <h3 className="font-display text-3xl font-semibold leading-none tracking-tight text-white sm:text-4xl">
            {detail.heading}
          </h3>
          <div className="space-y-5 text-lg leading-relaxed text-zinc-400">
            {detail.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Questions({ service }: { service: Service }) {
  const group = getFaqGroup(service.id)

  return (
    <section className="border-t border-white/5 bg-card py-20 sm:py-28">
      <div className="section-container grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div>
          <SectionBadge>FAQ</SectionBadge>
          <h2 className="font-display text-4xl font-semibold leading-none tracking-tight text-white sm:text-5xl">
            Common questions
          </h2>
          <Link to="/faq" className="group mt-6 inline-flex items-center font-medium text-red-500 hover:text-red-400">
            See all questions and pricing
            <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
        <FaqList faqs={group.faqs} />
      </div>
    </section>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

/** Layout shared by /website-design, /ads, and /seo-ai-search. Content comes from src/lib/services.ts */
export function ServicePage({ service }: { service: Service }) {
  return (
    <main>
      <Hero service={service} />
      <Included service={service} />
      <Stats service={service} />
      <Questions service={service} />
      <StartCta />
    </main>
  )
}
