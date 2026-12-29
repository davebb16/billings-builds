import { createFileRoute } from '@tanstack/react-router'
import { PageHero } from '@/components/PageHero'
import { ServiceCard } from '@/components/ServiceCard'
import { AuditCta } from '@/components/AuditCta'
import { services } from '@/lib/services'
import { pageHead } from '@/lib/site'

export const Route = createFileRoute('/services/')({
  head: () =>
    pageHead({
      title: 'Services | Kansas City Web Design, SEO & Ads | Billings Builds',
      description:
        'Website design, AI search optimization, Google & Meta ads, and Google SEO for Kansas City businesses. Based in Olathe, KS.',
      path: '/services',
    }),
  component: ServicesPage,
})

/** All services: the four cards that used to be on the homepage (ServiceCard, driven by services.ts) */
function ServicesPage() {
  return (
    <main>
      <PageHero eyebrow="Services" title="What we do" />
      <section className="py-16 sm:py-24">
        <div className="section-container">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service, index) => (
              <li key={service.slug}>
                <ServiceCard service={service} priority={index === 0} />
              </li>
            ))}
          </ul>
        </div>
      </section>
      <AuditCta />
    </main>
  )
}
