import { createFileRoute } from '@tanstack/react-router'
import { SectionBadge } from '@/components/SectionBadge'
import { Signature } from '@/components/Signature'
import { AuditCta } from '@/components/AuditCta'

const TITLE = 'About | Billings Builds'
const DESCRIPTION =
  'Billings Builds is a small web and marketing studio founded by David Billings. Hand-built websites, Google and AI search, and ads for small businesses.'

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

const principles = [
  {
    title: 'Built by people',
    description:
      'In a world of cheap AI slop websites, ours are designed and built by actual people. We use AI to speed up the busywork, never to replace the thinking.',
  },
  {
    title: 'You own everything',
    description:
      'Your website, your domain, your content, and your ad accounts belong to you. If you ever leave, it all goes with you.',
  },
  {
    title: 'No long-term contracts',
    description:
      "We'd rather keep your business by doing good work than by locking you in.",
  },
  {
    title: 'Plain-English reporting',
    description:
      "Every month you see what we did and what it brought in, without the jargon.",
  },
]

// ─── Sections ────────────────────────────────────────────────────────────────

function AboutHero() {
  return (
    <section className="pt-36 pb-20 sm:pb-28">
      <div className="section-container">
        <SectionBadge>About</SectionBadge>
        <h1 className="font-display font-semibold tracking-tight leading-[0.95] text-white text-[clamp(2.75rem,7vw,5.5rem)] max-w-5xl">
          A small studio that builds things <span className="text-red-500">by hand.</span>
        </h1>
        <p className="mt-10 text-base sm:text-lg text-zinc-400 max-w-2xl leading-relaxed">
          Billings Builds is a web and marketing studio for small businesses. We build websites,
          help businesses get found on Google and AI search, and run ads you can actually track.
        </p>
      </div>
    </section>
  )
}

function FounderSection() {
  return (
    <section className="py-24 sm:py-32 border-t border-white/5">
      <div className="section-container grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <div>
          <SectionBadge>Who we are</SectionBadge>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-white tracking-tight leading-none">
            Meet the founder
          </h2>
        </div>

        <div>
          <div className="space-y-5 text-lg leading-relaxed text-zinc-300">
            <p>
              Billings Builds was founded by David Billings, a full-stack software developer with
              a background in web applications, APIs, and mobile apps.
            </p>
            <p className="text-zinc-400">
              That engineering background shapes how we work. Our sites are fast, built by hand,
              and made to last, and every recommendation we make is based on what we can measure.
            </p>
            <p className="text-zinc-400">
              When you work with Billings Builds, you work with David directly. No hand-off to a
              junior team, and no account manager passing messages back and forth.
            </p>
          </div>

          <div className="mt-12 border-t border-white/10 pt-8">
            <Signature className="h-12 sm:h-14 w-auto text-zinc-300" />
            <p className="mt-4 text-sm text-zinc-500">David Billings, Founder</p>
          </div>
        </div>
      </div>
    </section>
  )
}

function PrinciplesSection() {
  return (
    <section className="py-24 sm:py-32 border-t border-white/5">
      <div className="section-container">
        <SectionBadge>How we work</SectionBadge>
        <h2 className="font-display text-4xl sm:text-5xl font-semibold text-white tracking-tight leading-none mb-16">
          What you can count on
        </h2>
        <ol className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {principles.map(({ title, description }, i) => (
            <li key={title} className="border-t-2 border-white/10 pt-6 first:border-red-500">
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

// ─── Page ─────────────────────────────────────────────────────────────────────

function AboutPage() {
  return (
    <main>
      <AboutHero />
      <FounderSection />
      <PrinciplesSection />
      <AuditCta />
    </main>
  )
}
