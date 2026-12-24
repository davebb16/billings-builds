import { createFileRoute } from '@tanstack/react-router'
import { ArrowDown } from 'lucide-react'
import { PageHero } from '@/components/PageHero'
import { SectionBadge } from '@/components/SectionBadge'
import { FaqList } from '@/components/FaqList'
import { StartCta } from '@/components/StartCta'
import { faqGroups, investment } from '@/lib/faqs'
import { pageHead } from '@/lib/site'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/faq')({
  head: () =>
    pageHead({
      title: 'FAQ & Pricing | Billings Builds',
      description:
        'Answers about our websites, ads, and SEO for Kansas City builders and remodelers: timelines, ownership, hosting, meeting in person, and starting prices.',
      path: '/faq',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqGroups.flatMap((group) =>
          group.faqs.map(({ question, answer }) => ({
            '@type': 'Question',
            name: question,
            acceptedAnswer: { '@type': 'Answer', text: answer },
          })),
        ),
      },
    }),
  component: FaqPage,
})

function InvestmentSection() {
  return (
    <section id="investment" className="scroll-mt-32 border-t border-white/5 bg-card py-20 sm:py-28">
      <div className="section-container grid gap-12 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div>
          <SectionBadge>Investment</SectionBadge>
          <h2 className="font-display text-4xl font-semibold leading-none tracking-tight text-white sm:text-5xl">
            Starting prices
          </h2>
          <p className="mt-6 max-w-sm leading-relaxed text-zinc-400">{investment.intro}</p>
        </div>
        <dl className="border-t border-white/10">
          {investment.items.map(({ name, price, note }) => (
            <div key={name} className="grid gap-1 border-b border-white/10 py-6 sm:grid-cols-[1fr_auto] sm:gap-x-8">
              <dt className="font-display text-xl font-medium text-white">{name}</dt>
              <dd className="font-display text-xl font-semibold text-red-500 sm:row-span-2 sm:text-right">{price}</dd>
              <dd className="text-sm leading-relaxed text-zinc-400">{note}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

function FaqPage() {
  return (
    <main>
      <PageHero
        eyebrow="FAQ"
        title="Questions we hear a lot."
        intro="How we work, what each service includes, and what it costs. Don’t see your question? Call us or start a project and ask."
      >
        <a href="#investment" className="group mt-8 inline-flex items-center font-medium text-red-500 hover:text-red-400">
          Jump to pricing
          <ArrowDown className="ml-1 h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
        </a>
      </PageHero>

      {faqGroups.map((group, i) => (
        <section key={group.id} aria-labelledby={`faq-${group.id}`} className={cn('py-16 sm:py-20', i > 0 && 'border-t border-white/5')}>
          <div className="section-container grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <h2 id={`faq-${group.id}`} className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {group.heading}
            </h2>
            <FaqList faqs={group.faqs} />
          </div>
        </section>
      ))}

      <InvestmentSection />
      <StartCta />
    </main>
  )
}
