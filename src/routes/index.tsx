import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { CtaButton } from '@/components/CtaButton'
import { SectionBadge } from '@/components/SectionBadge'
import { SpaceBackground } from '@/components/SpaceBackground'
import { AuditCta } from '@/components/AuditCta'
import { services } from '@/lib/services'
import { ServiceCard } from '@/components/ServiceCard'
import { trackAuditClick } from '@/lib/analytics'
import kcSkyline from '@/assets/images/kc-skyline.webp'
import kcSkyline720 from '@/assets/images/kc-skyline-720.webp'
import kcSkyline960 from '@/assets/images/kc-skyline-960.webp'
import kcSkyline1440 from '@/assets/images/kc-skyline-1440.webp'

const TITLE = 'Billings Builds | Websites, SEO, GEO, & Ads'
// Shown when the link is shared (iMessage, social). iMessage trims "Billings Builds |" off TITLE,
// and the preview image already shows the logo, so the shared title uses the hero headline instead
const SHARE_TITLE = "What's your online marketing missing?"
const DESCRIPTION =
  'Kansas City-based agency that helps your customers find you online. You handle fulfillment. We fill your pipeline. Get your free marketing audit today.'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: 'description', content: DESCRIPTION },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: SHARE_TITLE },
      { property: 'og:description', content: DESCRIPTION },
      { property: 'og:url', content: 'https://billingsbuilds.com/' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: SHARE_TITLE },
      { name: 'twitter:description', content: DESCRIPTION },
    ],
    links: [{ rel: 'canonical', href: 'https://billingsbuilds.com/' }],
  }),
  component: HomePage,
})

// ─── Data ────────────────────────────────────────────────────────────────────

// ─── Sections ────────────────────────────────────────────────────────────────

function HeroSection() {
  return (
    <section className="theme-dark relative flex flex-col justify-center overflow-hidden bg-background text-foreground sm:min-h-svh">
      {/* Full screen from sm up. On phones it sizes to its content, so the services start peeking in below */}
      <SpaceBackground />

      <div className="section-container relative z-10 w-full pt-36 pb-16 sm:pb-24 flex flex-col items-start text-left sm:items-center sm:text-center">

        <h1 className="font-display font-semibold tracking-tight leading-[0.92] text-white text-[clamp(2.25rem,9vw,5.5rem)] max-w-6xl sm:mx-auto">
          What's your online
          <br />
          marketing <span className="text-red-500">missing</span>?
        </h1>

        <div className="mt-8 sm:mt-12 flex flex-col items-start gap-10 sm:items-center">
          <p className="text-base sm:text-lg text-zinc-400 max-w-3xl sm:mx-auto leading-relaxed">
          Maybe it's your Google ranking, how you show up in AI search, your
  website, or your ads. <br className="hidden sm:block" /> We'll find what's costing you customers,
  then help you fix it.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Link to="/free-audit" className="w-full sm:w-auto" onClick={() => trackAuditClick('hero')}>
              <CtaButton size="lg" className="w-full sm:w-auto px-8 py-5 text-sm">
What's Holding Me Back?               <ArrowRight className="ml-2 h-4 w-4" />
              </CtaButton>
            </Link>
            
          </div>
        </div>

      </div>

      {/* Scroll hint */}
      <a
        href="#services"
        aria-label="Scroll to services"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-1.5 text-zinc-600 hover:text-zinc-400 transition-colors cursor-pointer z-10"
      >
        <span className="text-xs tracking-widest uppercase">Scroll</span>
        <ChevronDown className="h-4 w-4 animate-bounce" aria-hidden="true" />
      </a>
    </section>
  )
}

function ServicesSection() {
  return (
    <section id="services" className="pt-16 pb-24 sm:py-32 border-t border-white/5 scroll-mt-20">
      <div className="section-container">
        <div className="mb-16 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionBadge>Services</SectionBadge>
            <h2 className="font-display text-4xl sm:text-6xl font-semibold text-white tracking-tight leading-none">
              What we do
            </h2>
          </div>
          
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => (
            <li key={service.slug}>
              <ServiceCard service={service} priority={index === 0} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function WhySection() {
  return (
    <section className="py-24 sm:py-32 border-t border-white/5 bg-card">
      <div className="section-container grid items-center gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
        <div>
          <SectionBadge className="text-zinc-400">Why Billings Builds</SectionBadge>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-white tracking-tight leading-[1.05] max-w-2xl">
            KC-based agency that prioritizes <span className="text-red-500">quality and speed</span>.
          </h2>
          <div className="mt-8 max-w-2xl space-y-4 text-base sm:text-lg leading-relaxed text-zinc-400">
           
          <p>We don't believe in months-long timelines or cookie-cutter templates. Every project is built around your business, your customers, and your goals, and we move quickly without cutting corners.</p> <p>
            Based out of Kansas City, our founder works personally with every client, giving you access to someone who cares about your results as much as you do.
            </p>
          </div>
        </div>

        <figure className="mx-auto w-full max-w-sm lg:max-w-none">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-black/30">
            {/* Zoomed toward the skyline and Union Station, trimming the lawn */}
            <img
              src={kcSkyline}
              srcSet={`${kcSkyline720} 720w, ${kcSkyline960} 960w, ${kcSkyline1440} 1440w, ${kcSkyline} 1920w`}
              sizes="(min-width: 1024px) 50vw, min(100vw, 24rem)"
              alt="Union Station and the downtown Kansas City skyline from Liberty Memorial"
              width={1920}
              height={1080}
              loading="lazy"
              className="h-full w-full scale-[1.45] object-cover origin-[50%_42%]"
            />
          </div>
        </figure>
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
      <WhySection />
      <AuditCta />
    </main>
  )
}
