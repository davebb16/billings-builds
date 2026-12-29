import { createFileRoute } from '@tanstack/react-router'
import { SectionBadge } from '@/components/SectionBadge'
import { AuditCta } from '@/components/AuditCta'
import founderPhoto from '@/assets/images/founder.webp'
import kcSkyline from '@/assets/images/kc-skyline.webp'
import kcSkylineSmall from '@/assets/images/kc-skyline-960.webp'

const TITLE = 'About Us | Billings Builds, Kansas City Web Design'
const DESCRIPTION =
  "Based in the Kansas City area, Billings Builds isn't just another bloated agency. Work with the founder on every deal, giving you access to someone who personally cares about your results as much as you do."

export const Route = createFileRoute('/about')({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: 'description', content: DESCRIPTION },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
      { property: 'og:url', content: 'https://billingsbuilds.com/about' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: TITLE },
      { name: 'twitter:description', content: DESCRIPTION },
    ],
    links: [{ rel: 'canonical', href: 'https://billingsbuilds.com/about' }],
  }),
  component: AboutPage,
})

// ─── Data ────────────────────────────────────────────────────────────────────

// ─── Sections ────────────────────────────────────────────────────────────────

function AboutHero() {
  return (
    <section className="relative flex flex-col overflow-hidden border-b border-white/5 bg-background lg:block lg:min-h-[78svh]">
      <div aria-hidden="true" className="dot-texture absolute inset-0" />

      <div className="section-container relative pt-10 pb-14 lg:flex lg:min-h-[78svh] lg:items-center lg:pt-[calc(9rem+var(--promo-h))] lg:pb-24">
        <div className="lg:max-w-[62%]">
          <SectionBadge>About Us</SectionBadge>
          <h1 className="max-sm:leading-[1.12] font-display font-semibold tracking-tight leading-[0.95] text-white text-[clamp(2.125rem,6vw,5rem)]">
            Work directly with <span className="block text-red-500">the founder.</span>
          </h1>
          <p className="mt-8 text-base sm:text-lg text-zinc-400 leading-relaxed lg:max-w-[84%]">
            Based in the Kansas City area, Billings Builds isn't just another bloated agency. Work with the founder on every deal, giving you access to someone who personally cares about your results as much as you do.
          </p>
        </div>
      </div>

      {/* Kansas City photo, full color, cut on a diagonal on large screens */}
      <div className="relative order-first h-80 overflow-hidden [clip-path:polygon(0_0,100%_0,100%_82%,0_100%)] sm:h-[26rem] lg:absolute lg:inset-y-0 lg:right-0 lg:order-none lg:h-auto lg:w-[40%] lg:[clip-path:polygon(32%_0,100%_0,100%_100%,0_100%)]">
        <img
          src={kcSkyline}
          // Phones get the 960px version (the photo is shown at about 40% width on desktop)
          srcSet={`${kcSkylineSmall} 960w, ${kcSkyline} 1920w`}
          sizes="(min-width: 1024px) 40vw, 100vw"
          alt="Union Station and the downtown Kansas City skyline from Liberty Memorial"
          width={1920}
          height={1080}
          fetchPriority="high"
          className="h-full w-full scale-[1.4] object-cover object-[center_40%] origin-[50%_38%] lg:translate-x-[10%]"
        />
        <span aria-hidden="true" className="photo-shade pointer-events-none absolute inset-0" />
      </div>
    </section>
  )
}

function FounderSection() {
  return (
    <section className="py-24 sm:py-32 border-t bg-card border-white/5">
      <div className="section-container grid items-start gap-12 lg:grid-cols-[17rem_1fr] lg:gap-16">
        <figure className="mx-auto w-full max-w-[17rem] lg:mx-0">
          <img
            src={founderPhoto}
            alt="David Billings, founder of Billings Builds"
            width={960}
            height={1200}
            loading="lazy"
            className="aspect-[4/5] w-full rounded-2xl border border-white/10 object-cover shadow-2xl shadow-black/30"
          />
          <figcaption className="mt-4">
            <span className="block font-display text-lg font-medium text-white">David Billings</span>
            <span className="block text-sm text-zinc-400">Founder</span>
          </figcaption>
        </figure>

        <div>
          <SectionBadge>Our story</SectionBadge>
          <h2 className="max-sm:leading-[1.12] font-display text-[1.875rem] sm:text-5xl font-semibold text-white tracking-tight leading-none">
            Founded in 2026. <br/><span className="text-red-500">Built on years of experience.</span>
          </h2>
          <div className="mt-8 max-w-3xl space-y-5 text-lg leading-relaxed text-zinc-300">
            <p>
            Billings Builds was founded in 2026, and here's why that's an advantage for you. To large agencies, you're just another number. But we give you the extra time, attention, and care you deserve.


            </p>
            <p className="text-zinc-400">
            And being new doesn't mean being inexperienced. Our founder, David Billings, has been helping businesses grow for years. He has a Computer Science degree and years of experience managing client accounts for other agencies, so he knows both the technical side and the marketing side. Put that expertise to work for your business, without the bloat or the long timelines.
            </p>
            
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function AboutPage() {
  return (
    <main>
      <AboutHero />
      <FounderSection />
      <AuditCta />
    </main>
  )
}
