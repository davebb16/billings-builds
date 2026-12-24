import type { ReactNode } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Star, X } from 'lucide-react'
import { siGoogle } from 'simple-icons'
import { CtaButton } from '@/components/CtaButton'
import { SectionBadge } from '@/components/SectionBadge'
import { SpaceBackground } from '@/components/SpaceBackground'
import { WorkCard } from '@/components/WorkCard'
import { StartCta } from '@/components/StartCta'
import { showcase, work, type WorkProject } from '@/lib/work'
import { GOOGLE_REVIEWS_URL } from '@/lib/contactInfo'
import { pageHead } from '@/lib/site'
import { cn, isLiveUrl } from '@/lib/utils'
import { businessJsonLd } from '@/lib/business'
import { trackStartClick } from '@/lib/analytics'
import kcSkyline from '@/assets/images/kc-skyline.webp'
import kcSkyline720 from '@/assets/images/kc-skyline-720.webp'
import kcSkyline960 from '@/assets/images/kc-skyline-960.webp'
import kcSkyline1440 from '@/assets/images/kc-skyline-1440.webp'

export const Route = createFileRoute('/')({
  head: () =>
    pageHead({
      title: 'Billings Builds | Premium Websites for Kansas City Builders',
      // iMessage trims "Billings Builds |" off the title and the preview image shows the logo,
      // so link previews use the hero headline
      shareTitle: 'The highest quality websites in the Kansas City area.',
      description:
        'Premium websites for Kansas City home builders, remodelers, and high-end service businesses. Based in Olathe, KS. Start a project today.',
      path: '/',
      jsonLd: businessJsonLd,
    }),
  component: HomePage,
})

// ─── Data ────────────────────────────────────────────────────────────────────

// "Why choose us" comparison: `problem` is David's own wording (keep it exactly as written);
// `label` and `us` are drafts for him to edit
const comparison = [
  {
    label: 'Getting leads',
    problem: 'A lot of sites prioritize looks over content, SEO, and AI optimization. They don’t actually generate leads.',
    us: 'We plan every page around getting you calls: clear content, set up for Google, and written so AI search can read it and recommend your services.',
  },
  {
    label: 'Design',
    problem: 'Many established designers are building websites that still look like they were built in 2005. They damage your company’s image.',
    us: 'A modern, custom design that makes your company look as good as your work, and loads fast on phones.',
  },
  {
    label: 'Attention to detail',
    problem:
      'Cheap sites thrown together with basic templates or AI, with little strategy or attention to detail. They do a poor job generating leads and they hurt your image.',
    us: 'Built from scratch around a plan for your business. David is the one you meet and the one who builds your site.',
  },
]

// ─── Sections ────────────────────────────────────────────────────────────────

function HeroSection() {
  return (
    <>
    {/* overflow-x only: the project screenshots hang out the bottom, so the starfield ends halfway down them */}
    <section className="theme-dark relative flow-root overflow-x-clip bg-background text-foreground">
      <SpaceBackground />

      <div className="section-container relative z-10 flex w-full flex-col items-center pt-32 text-center sm:pt-40">
        <p className="mb-10 inline-flex items-center rounded-full border border-white/25 bg-zinc-900/70 px-3.5 py-1.5 whitespace-nowrap font-mono text-[0.625rem] font-medium uppercase tracking-[0.1em] sm:tracking-[0.18em] text-zinc-200  backdrop-blur-sm sm:mb-12 sm:px-5 sm:py-2 sm:text-xs">
          Best Web Design Agency in Kansas City
        </p>
        <h1 className="mx-auto font-display text-[clamp(2.125rem,7vw,5.25rem)] font-semibold leading-[0.95] tracking-normal text-white">
          <SelectionBox label="Kansas City">Billings Builds</SelectionBox>
          <br />
          <span className="text-red-500">premium websites</span>.
        </h1>

        <p className="mx-auto mt-6 max-w-3xl text-base leading-relaxed text-zinc-400 sm:text-xl">
          Your work is high-quality. Your website should be too. Whether you’re a premium remodeler, builder, or service business, let’s make your first impression a good one.
        </p>

        <CtaButton asChild size="lg" className="mt-8 w-full px-8 py-5 text-sm shadow-lg shadow-red-600/25 sm:w-auto">
          <Link to="/start" onClick={() => trackStartClick('hero')}>
            Get Started
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Link>
        </CtaButton>
      </div>

      <HeroShots />
    </section>
    {/* Room for the half of the screenshots that hangs below the hero (same widths as HeroShots' negative margin) */}
    <div aria-hidden="true" className="pt-[23.75%] sm:pt-[16.25%] lg:pt-[15%]" />
    </>
  )
}

/** A design-tool style selection frame (thin red border, square corner handles, optional tag on top) */
function SelectionBox({ label, children }: { label?: string; children: ReactNode }) {
  const handle = 'absolute min-h-2 w-[0.14em] min-w-2 border border-red-500 bg-white'

  return (
    <span className="relative inline-block whitespace-nowrap border border-red-500/90 px-[0.18em] pt-[0.16em] pb-[0.1em]">
      {label && (
        <span
          aria-hidden="true"
          className="absolute top-0 leading-normal left-1/2 -translate-x-1/2 -translate-y-1/2 rounded bg-red-600 px-2 py-0.5 font-sans text-[0.5rem] font-semibold uppercase tracking-[0.15em] text-on-red sm:text-[0.625rem]"
        >
          {label}
        </span>
      )}
      <span aria-hidden="true" className={cn(handle, 'top-0 left-0 -translate-x-1/2 -translate-y-1/2')} />
      <span aria-hidden="true" className={cn(handle, 'top-0 right-0 translate-x-1/2 -translate-y-1/2')} />
      <span aria-hidden="true" className={cn(handle, 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2')} />
      <span aria-hidden="true" className={cn(handle, 'right-0 bottom-0 translate-x-1/2 translate-y-1/2')} />
      {children}
    </span>
  )
}

/**
 * Three project sites as browser windows along the bottom of the hero, shown in full (never cut off):
 * the middle one highest and in front, the two side ones lower at the same height, tucked behind it,
 * with some space left at the sides of the screen. Projects repeat to fill three when there are fewer.
 * The middle window sits in the page flow and sets the height; the side ones are positioned off it
 * (vw units, since the row spans the full width), and the bottom padding leaves room for them.
 */
function HeroShots() {
  const projects = work.filter((project) => project.image)
  if (projects.length === 0) return null
  const [left, middle, right] = [0, 1, 2].map((i) => projects[i % projects.length])

  const frame = 'overflow-hidden rounded-xl border border-white/15 bg-zinc-900 sm:rounded-2xl'
  const side = 'absolute top-1/2 z-10 w-[64%] -translate-y-1/2 shadow-2xl shadow-black/60 sm:w-[42%] lg:w-[38%]'

  return (
    // The negative bottom margin is half the middle window's height (its width x 10/16 / 2, as a % of the row's
    // width), so the hero, and its starfield, ends halfway down the screenshots
    <div className="relative z-20 mt-12 -mb-[23.75%] sm:mt-16 sm:-mb-[16.25%] lg:-mb-[15%]">
      <Shot project={left} className={cn(frame, side, 'left-[2%] sm:left-[4%] lg:left-[8%]')} decorative={projects.length < 1} />
      <Shot
        project={middle}
        className={cn(frame, 'relative z-20 mx-auto w-[76%] shadow-[0_30px_90px_-10px_rgba(0,0,0,0.9)] sm:w-[52%] lg:w-[48%]')}
        decorative={projects.length < 2}
        priority
      />
      <Shot project={right} className={cn(frame, side, 'right-[2%] sm:right-[4%] lg:right-[8%]')} decorative={projects.length < 3} />
    </div>
  )
}

function Shot({ project, className, decorative, priority = false }: { project: WorkProject; className: string; decorative: boolean; priority?: boolean }) {
  const image = project.image!
  return (
    <div className={className}>
      <img
        src={image.src}
        srcSet={image.srcSet}
        sizes="(min-width: 640px) 52vw, 78vw"
        // A repeated project (filling a slot) is decoration: don't read it twice
        alt={decorative ? '' : image.alt}
        width={1600}
        height={1000}
        fetchPriority={priority ? 'high' : 'low'}
        decoding="async"
        className="aspect-[16/10] w-full object-cover object-top"
      />
    </div>
  )
}

function GoogleRating() {
  const content = (
    <>
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 text-zinc-300" aria-hidden="true">
        <path d={siGoogle.path} />
      </svg>
      <span className="flex gap-0.5" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
        ))}
      </span>
      <span>
        <span className="font-medium text-white">5.0</span> on Google
      </span>
    </>
  )
  const className = 'inline-flex items-center gap-2.5 text-sm text-zinc-400'

  if (!isLiveUrl(GOOGLE_REVIEWS_URL)) {
    return <p className={className}>{content}</p>
  }

  return (
    <a
      href={GOOGLE_REVIEWS_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Rated 5.0 out of 5 stars on Google. Read our reviews (opens in a new tab)"
      className={cn(className, 'rounded-sm transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-500')}
    >
      {content}
      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  )
}

function WhatGoesWrongSection() {
  return (
    <section className="border-t border-white/5 py-20 sm:py-28">
      <div className="section-container">
        <p className="mb-12 text-center text-sm font-semibold uppercase tracking-[0.25em] text-red-500 sm:mb-16">
          Why choose us?
        </p>

        <h2 className="max-w-4xl font-display text-[clamp(2.5rem,6vw,5rem)] font-semibold leading-[0.95] tracking-tight text-white">
          Choosing the wrong web designer is an <span className="text-red-500">expensive mistake.</span>
        </h2>
        <p className="mt-8 max-w-2xl border-l-2 border-red-500 pl-5 text-base leading-relaxed text-zinc-400 sm:text-lg">
          We regularly talk to business owners who spent thousands of dollars and waited months, only to get a website
          that made them look worse or brought in fewer customers.
        </p>

        <ul className="mt-14 border-t border-white/10 sm:mt-16">
          {comparison.map(({ label, problem, us }) => (
            <li
              key={label}
              className="grid gap-4 border-b border-white/10 py-8 md:grid-cols-[12rem_1fr_1fr] md:gap-10"
            >
              <h3 className="pt-0.5 text-xs font-semibold uppercase tracking-[0.18em] text-white">{label}</h3>
              <p className="flex gap-3 leading-relaxed text-zinc-500">
                <X className="mt-1 h-4 w-4 shrink-0 text-zinc-600" aria-hidden="true" />
                <span>
                  <span className="sr-only">Common problem: </span>
                  {problem}
                </span>
              </p>
              <p className="flex gap-3 font-medium leading-relaxed text-white">
                <Check className="mt-1 h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
                <span>
                  <span className="sr-only">What we do: </span>
                  {us}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function WhyChooseSection() {
  return (
    <section className="border-t border-white/5 py-20 sm:py-32">
      <div className="section-container grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <div className="lg:sticky lg:top-40 lg:self-start">
          <SectionBadge>Why choose us</SectionBadge>
          <h2 className="font-display text-4xl font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl">
            Don't take our word for it. <span className="text-red-500">Look.</span>
          </h2>
        </div>

        <ol className="divide-y divide-white/10 border-y border-white/10">
          <li className="grid gap-4 py-8 sm:grid-cols-[4rem_1fr] sm:py-10">
            <span className="font-display text-sm font-semibold tabular-nums text-red-500">01</span>
            <div>
              <h3 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">Five stars on Google.</h3>
              <p className="mt-3 max-w-xl leading-relaxed text-zinc-400 sm:text-lg">
                Every review we have is five stars. Read them and see what working with us is like.
              </p>
              <div className="mt-5">
                <GoogleRating />
              </div>
            </div>
          </li>
          <li className="grid gap-4 py-8 sm:grid-cols-[4rem_1fr] sm:py-10">
            <span className="font-display text-sm font-semibold tabular-nums text-red-500">02</span>
            <div>
              <h3 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">Our sites look better. See for yourself.</h3>
              <p className="mt-3 max-w-xl leading-relaxed text-zinc-400 sm:text-lg">
                You don't have to guess. Look at a site before and after we rebuilt it, then pull up your competitors'
                sites and compare.
              </p>
              <a href="#work" className="group mt-5 inline-flex items-center font-medium text-red-500 hover:text-red-400">
                See the before and after
                <ArrowDown className="ml-1 h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
              </a>
            </div>
          </li>
          <li className="grid gap-4 py-8 sm:grid-cols-[4rem_1fr] sm:py-10">
            <span className="font-display text-sm font-semibold tabular-nums text-red-500">03</span>
            <div>
              <h3 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">A new company with years of experience.</h3>
              <p className="mt-3 max-w-xl leading-relaxed text-zinc-400 sm:text-lg">
                Billings Builds is new. David has been building websites for years. Plenty of companies with 20 years
                in the business still build sites the way they did 20 years ago. We build for how people search and
                shop today: fast on phones, set up for Google, and made to get you calls.
              </p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  )
}

function ShowcaseSection() {
  // The before/after project if there is one, otherwise the first project as a big screenshot
  const featured = showcase ?? work[0]

  return (
    <section id="work" className="scroll-mt-28 border-t border-white/5 py-20 sm:py-32">
      <div className="section-container">
        <div className="mb-14 grid gap-8 sm:mb-20 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
          <div>
            <SectionBadge>Why it matters</SectionBadge>
            <h2 className="font-display text-4xl font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl">
              Your website is the first job <span className="text-red-500">they see.</span>
            </h2>
          </div>
          <div className="space-y-5 text-base leading-relaxed text-zinc-400 sm:text-lg">
            <p>
              Before anyone calls, they look you up. Most of the time that means your website, on their phone, next
              to two or three other companies.
            </p>
            <p>
              If your site looks dated, they assume your work is too. If it looks sharp, loads fast, and shows off
              your best projects, they pick up the phone.
            </p>
            <p className="font-medium text-white">You put real care into every job. Your website should show it.</p>
          </div>
        </div>

        {featured && <WorkCard project={featured} large />}
      </div>
    </section>
  )
}

// David's live-site "Why Billings Builds" section, copied exactly from the live homepage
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
      <WhatGoesWrongSection />
      <WhySection />
      <WhyChooseSection />
      <ShowcaseSection />
      <StartCta />
    </main>
  )
}
