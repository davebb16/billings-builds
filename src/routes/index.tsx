import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight, Check, Star, X } from 'lucide-react'
import { CtaButton } from '@/components/CtaButton'
import { SpaceBackground } from '@/components/SpaceBackground'
import { WorkCard } from '@/components/WorkCard'
import { BeforeAfterSlider } from '@/components/BeforeAfterSlider'
import { FaqList } from '@/components/FaqList'
import { SectionBadge } from '@/components/SectionBadge'
import { AuditCta } from '@/components/AuditCta'
import { showcase, work, type WorkProject } from '@/lib/work'
import { getService } from '@/lib/services'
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
        'Premium websites for Kansas City home builders, remodelers, and high-end service businesses. Based in Olathe, KS. Book a call today.',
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
    label: 'Lead Generation',
    problem: 'A lot of sites prioritize looks over content, SEO, and AI optimization. They don’t actually generate leads.',
    us: 'We plan every page around getting you calls: clear content, set up for Google, and written so AI search can read it and recommend your services.',
  },
  {
    label: 'Design',
    problem: 'Many established designers are building websites that still look like they were built in 2005. They damage your company’s image, and as a result, bring in less customers.',
    us: 'Every website is built with the latest web standards in mind, so you get a modern, custom design that makes your company look as good as your work. It loads fast and is optimized to be shown more often on Google and AI searches.',
  },
  {
    label: 'Attention to detail',
    problem:
      'Cheap sites thrown together with basic templates or AI, with little strategy or attention to detail. They do a poor job generating leads and they hurt your image.',
    us: 'We plan your entire site around getting you more calls. Our sites are visually stricking and modern. Each one is built from scratch for your unique needs.',
  },
]

// ─── Sections ────────────────────────────────────────────────────────────────

function HeroSection() {
  return (
    <>
    {/* overflow-x only: the project screenshots hang out the bottom, so the starfield ends halfway down them */}
    <section className="theme-dark relative flow-root overflow-x-clip bg-background text-foreground">
      <SpaceBackground />

      <div className="section-container relative z-10 flex w-full flex-col items-center pt-[calc(8rem+var(--promo-h))] text-center sm:pt-[calc(10rem+var(--promo-h))]">
        {/* The pill is the page's h1 (the search phrase); the big headline below is styled text */}
        <h1 className="mb-10 inline-flex items-center rounded-full border border-white/25 bg-zinc-900/70 px-3.5 py-1.5 whitespace-nowrap font-mono text-[0.625rem] font-medium uppercase tracking-[0.1em] sm:tracking-[0.18em] text-zinc-200  backdrop-blur-sm sm:mb-12 sm:px-5 sm:py-2 sm:text-xs">
          The Best Web Design in Kansas City
        </h1>
        <p className="mx-auto font-display text-[clamp(2.125rem,7vw,5.25rem)] font-semibold leading-[0.95] tracking-normal text-white">
          Let's Build Your
          <br />
          <span className="text-red-500">Premium Website</span>
        </p>

        <p className="mx-auto mt-6 max-w-3xl text-base leading-relaxed text-zinc-400 sm:text-xl">
           Your work is high-quality. Your website should be too. We build lead generating sites for premium remodelers, builders, service businesses, and more.
        </p>

        <CtaButton asChild size="lg" className="mt-8 w-full px-8 py-5 text-sm shadow-lg shadow-red-600/25 sm:w-auto">
          <Link to="/start" onClick={() => trackStartClick('hero')}>
            Book a Call
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Link>
        </CtaButton>
      </div>

      <HeroShots />
    </section>
    {/* Room for the half of the screenshots that hangs below the hero (same widths as HeroShots' negative
        margin). Transparent like the Who we are section below, so the page grid starts at the middle of
        the screenshots */}
    <div aria-hidden="true" className="border-t border-white/10 pt-[23.75%] sm:pt-[16.25%] lg:pt-[15%]" />
    </>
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

// Google rating bar at the top of Results. "Read our reviews" only links once the reviews URL is real
function ProblemSection() {
  return (
    <section className="border-t border-white/10 bg-background pb-20 sm:pb-28">
      {/* Opening: the text on the left, the Kansas City photo on the right, cut on a diagonal from lg up (same
          treatment as the About hero). Phones: the photo first, full width, with a slanted bottom edge */}
      <div className="relative flex flex-col lg:block">
        <div className="relative order-first h-64 overflow-hidden [clip-path:polygon(0_0,100%_0,100%_82%,0_100%)] sm:h-80 lg:absolute lg:inset-y-0 lg:right-0 lg:order-none lg:h-auto lg:w-[40%] lg:[clip-path:polygon(32%_0,100%_0,100%_100%,0_100%)]">
          <img
            src={kcSkyline}
            srcSet={`${kcSkyline720} 720w, ${kcSkyline960} 960w, ${kcSkyline1440} 1440w, ${kcSkyline} 1920w`}
            sizes="(min-width: 1024px) 40vw, 100vw"
            alt="Union Station and the downtown Kansas City skyline from Liberty Memorial"
            width={1920}
            height={1080}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-[center_40%]"
          />
          <span aria-hidden="true" className="photo-shade pointer-events-none absolute inset-0" />
        </div>

        {/* Heading (what we hear), the takeaway in big type, then the paragraph: one block that fades in together */}
        <div className="section-container relative pt-12 sm:pt-16 lg:py-24">
        <div className="max-w-4xl lg:max-w-[58%]">
          <h2 className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-zinc-200 sm:text-base">
            What local businesses are telling us
          </h2>
          <p className="mt-3 font-display text-[clamp(2.5rem,6vw,5rem)] font-semibold leading-[0.95] tracking-tight text-white sm:mt-4 lg:text-[clamp(3rem,4.6vw,4.25rem)]">
            Choosing the wrong web designer is an <span className="text-red-500">expensive mistake.</span>
          </p>
          <p className="mt-8 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
          We hear it often: a business owner spent thousands of dollars on a website. They waited months. The result? A website that brings in less customers, or a dated site that looks like it was made twenty years ago. Here's what we do help Kansas City businesses avoid that mistake.
          </p>
        </div>
        </div>
      </div>

      <div className="section-container relative">


        {/* What separates a poorly made site from ours: typical agencies & freelancers vs us */}
        {/* No heading or column labels: the X / check icons carry it (each row has screen-reader labels). From lg
            up the list's top line sits right at the bottom of the KC photo */}
        <ul className="mt-12 border-t border-white/10 sm:mt-16 lg:mt-0">
          {comparison.map(({ label, problem, us }) => (
            <li
              key={label}
              className="grid gap-4 border-b border-white/10 py-8 md:grid-cols-[12rem_1fr_1fr] md:gap-10"
            >
              <h3 className="pt-0.5 text-xs font-semibold uppercase tracking-[0.18em] text-white">{label}</h3>
              <p className="flex gap-3 leading-relaxed text-zinc-400">
                <X className="mt-1 h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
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

function CaseStudySection() {
  // The before/after project if there is one, otherwise the first project as a big screenshot
  const featured = showcase ?? work[0]
  if (!featured) return null
  const live = isLiveUrl(featured.url)
  const story = featured.story

  return (
    <section id="work" className="scroll-mt-28 border-t border-white/10 py-16 sm:py-24">
      <div className="section-container relative">
        {/* Top: the story (full width so it takes fewer lines) */}
        <div>
          <div>
            <h2 className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-zinc-200 sm:text-base">Featured Before and After</h2>
            <p className="mt-3 font-display text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.05] tracking-tight text-white">
              {featured.name}
            </p>
            {story && (
              <div className="mt-5 space-y-3 text-base leading-relaxed text-zinc-400 sm:text-lg">
                {story.intro.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* The before/after slider, full section width */}
        <div className="mt-10 sm:mt-12">
          {featured.before && featured.image ? (
            <BeforeAfterSlider before={featured.before} after={featured.image} name={featured.name} />
          ) : (
            <WorkCard project={featured} large caption={false} />
          )}
          {story && (
            <div className="mt-3 flex flex-col items-start gap-2 text-sm leading-relaxed text-zinc-500 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              <p>
                <CaptionWithLink caption={story.caption} url={live ? featured.url : undefined} />
              </p>
              {live && (
                <a
                  href={featured.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex shrink-0 items-center gap-1 font-medium text-zinc-300 transition-colors hover:text-white"
                >
                  Visit site
                  <span className="sr-only"> (opens {featured.name}'s website in a new tab)</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>

        {/* What we fixed, full width. Same style as the comparison in The Problem: column labels from md
            up, X for before, check for after */}
        {story && (
          <>
            <div aria-hidden="true" className="mt-10 hidden gap-10 pb-3 text-xs font-semibold uppercase tracking-[0.18em] md:grid md:grid-cols-[12rem_1fr_1fr]">
              <span className="text-zinc-500">What we fixed</span>
              <span className="text-zinc-500">Before</span>
              <span className="text-red-500">After</span>
            </div>
            <ul className="mt-8 border-t border-white/10 md:mt-0">
              {story.fixes.map(({ label, before, after }) => (
                <li key={label} className="grid gap-2 border-b border-white/10 py-4 md:grid-cols-[12rem_1fr_1fr] md:gap-10">
                  <h3 className="pt-0.5 text-xs font-semibold uppercase tracking-[0.18em] text-white">{label}</h3>
                  <p className="flex gap-3 leading-snug text-zinc-400">
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
                    <span>
                      <span className="sr-only">Before: </span>
                      {before}
                    </span>
                  </p>
                  <p className="flex gap-3 font-medium leading-snug text-white">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
                    <span>
                      <span className="sr-only">After: </span>
                      {after}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}

        {/* Last: the client's Google review (word for word, the payoff) with a "Let's Redesign Your Site"
            card on its right. The review is styled like a review on Google (white card in both color modes,
            Google's fonts, sizes, and colors). Phones: review first, then the card */}
        {story?.review && (
          <div className="mt-10 sm:mt-12">
          <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <figure className="rounded-lg bg-[#fff] p-5 font-[Roboto,Arial,sans-serif] text-[#202124] shadow-lg shadow-black/30 sm:p-6">
            <figcaption className="flex items-start gap-3">
              <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e8710a] text-lg font-medium text-[#fff]">
                {story.review.author.charAt(0)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-medium leading-6">{story.review.author}</span>
                <span className="block text-xs leading-4 text-[#70757a]">{story.review.business}</span>
              </span>
              <GoogleLogo />
            </figcaption>
            <div className="mt-3 flex items-center gap-2">
              <span className="flex" role="img" aria-label={`${story.review.rating} out of 5 stars`}>
                {Array.from({ length: story.review.rating }, (_, i) => (
                  <Star key={i} className="h-4 w-4 fill-[#fbbc04] text-[#fbbc04]" aria-hidden="true" />
                ))}
              </span>
              <span className="text-xs text-[#70757a]">Google review</span>
            </div>
            <blockquote className="mt-2 space-y-3 text-sm leading-5 text-[#3c4043]">
              {story.review.paragraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </blockquote>
            {isLiveUrl(GOOGLE_REVIEWS_URL) && (
              <a
                href={GOOGLE_REVIEWS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-sm font-medium text-[#1a73e8] hover:underline"
              >
                See it on Google
                <span className="sr-only"> (opens our Google reviews in a new tab)</span>
              </a>
            )}
          </figure>
          <div className="flex flex-col justify-between gap-10 rounded-lg border border-white/10 bg-card p-8 sm:p-10">
            <div>
              <p className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl">
                Let's Redesign <span className="text-red-500">Your Site</span>
              </p>
              <p className="mt-4 text-base leading-relaxed text-zinc-400">Schedule a call to see how we would help your business.</p>
            </div>
            <Link
              to="/start"
              onClick={() => trackStartClick('case_study')}
              className="group inline-flex items-center gap-2 self-start text-sm font-semibold uppercase tracking-[0.18em] text-red-400 transition-colors hover:text-red-300"
            >
              Book a Call
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
          </div>
          </div>
        )}
      </div>
    </section>
  )
}

// The homepage shows four of the Website Development page's questions, in this order
const HOME_FAQ_QUESTIONS = [
  'Do you use WordPress, Wix, or another page builder?',
  'How long does a new website take?',
  'How much does a website cost?',
  'Do I own the website?',
]
const allWebsiteFaqs = getService('website-design')?.page.faqs ?? []
const websiteFaqs = HOME_FAQ_QUESTIONS.flatMap((q) => allWebsiteFaqs.filter((faq) => faq.question === q)).map(
  ({ question, answer, sources }) => ({ question, answer, sources }),
)

// The Website Development page's questions (services.ts), so they stay in one place
function FaqSection() {
  return (
    <section className="border-t border-white/10 bg-background py-20 sm:py-28">
      <div className="section-container relative grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-400 sm:text-sm">FAQ</p>
          <h2 className="mt-4 font-display text-4xl font-semibold leading-[1] tracking-tight text-white sm:text-5xl">
            Frequently asked questions
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed text-zinc-400 sm:text-lg">
            Answers to our most frequent questions. Have another question? Schedule a call with an expert.
          </p>
          <Link
            to="/start"
            onClick={() => trackStartClick('faq')}
            className="group mt-6 inline-flex items-center gap-1.5 font-medium text-red-400 transition-colors hover:text-red-300"
          >
            Book a call
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
        <div>
          <FaqList faqs={websiteFaqs} />
        </div>
      </div>
    </section>
  )
}

// "Who we are": the live site's Why Billings Builds layout and header, with David's latest paragraphs
function WhySection() {
  return (
    <section className="pt-14 pb-16 sm:pt-20 sm:pb-20">
      {/* Kept short: the title and rating on the left, the paragraphs on the right (stacked on phones).
          The KC photo moved to The Problem section */}
      <div className="section-container grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div>
          <SectionBadge className="text-zinc-400">Who we are</SectionBadge>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-white tracking-tight leading-[1.05]">
            KC-based agency that prioritizes quality and speed.
          </h2>
          {/* Google rating, the reviews link stays small and muted */}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="flex items-center gap-3">
              <span className="flex gap-1" aria-hidden="true">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className="h-[1.125rem] w-[1.125rem] fill-yellow-400 text-yellow-400" />
                ))}
              </span>
              <span className="text-sm font-medium text-zinc-200 sm:text-base">5 stars on Google</span>
            </p>
            {isLiveUrl(GOOGLE_REVIEWS_URL) && (
              <a
                href={GOOGLE_REVIEWS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 text-xs text-zinc-400 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-white hover:decoration-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-500 sm:text-sm"
              >
                Read reviews
                <span className="sr-only"> (opens in a new tab)</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
        <div className="lg:pt-9">
          <div className="space-y-3 text-base sm:text-lg leading-relaxed text-zinc-400">
            <p>
              We are known for building the highest-quality websites in Kansas City. These sites not only look premium, but are optimized to convert visitors into customers, and to rank well in Google and AI search.
            </p>
            <p>
              We don't believe in months-long timelines or cookie-cutter templates. Every project is built around your business, your customers, and your goals, and we move quickly without cutting corners.
            </p>
          </div>
        </div>

      </div>
    </section>
  )
}


/** The case study caption with the site's domain (e.g. "dallahcoffeeco.com") turned into a link to the live site */
function CaptionWithLink({ caption, url }: { caption: string; url?: string }) {
  const domain = url ? new URL(url).hostname.replace(/^www\./, '') : ''
  const at = domain ? caption.indexOf(domain) : -1
  if (!url || at === -1) return caption
  return (
    <>
      {caption.slice(0, at)}
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-white hover:decoration-zinc-400"
      >
        {domain}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      {caption.slice(at + domain.length)}
    </>
  )
}

/** Google's "G", marking the review as one from Google */
function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="h-6 w-6 shrink-0" role="img" aria-label="Google">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function HomePage() {
  return (
    <main>
      <HeroSection />
      <WhySection />
      <ProblemSection />
      <CaseStudySection />
      <FaqSection />
      <AuditCta />
    </main>
  )
}
