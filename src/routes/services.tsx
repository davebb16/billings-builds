import { createFileRoute } from '@tanstack/react-router'
import { PageHero } from '@/components/PageHero'
import { ServiceCard } from '@/components/ServiceCard'
import { StartCta } from '@/components/StartCta'
import { services } from '@/lib/services'
import { pageHead } from '@/lib/site'

export const Route = createFileRoute('/services')({
  head: () =>
    pageHead({
      title: 'Services | Website Design, Ads & SEO in Kansas City | Billings Builds',
      description:
        'Website design, Google and Meta ads, and SEO and AI search for Kansas City builders, remodelers, and high-end service businesses. Based in Olathe, KS.',
      path: '/services',
    }),
  component: ServicesPage,
})

function ServicesPage() {
  const [featured, ...rest] = services

  return (
    <main>
      <PageHero
        eyebrow="Services"
        title={
          <>
            What we <span className="text-red-500">do.</span>
          </>
        }
        intro="Websites come first. When you want more calls, we run your ads and get you found on Google, Maps, and AI search."
      />

      <section className="py-16 sm:py-24">
        <div className="section-container space-y-6">
          <ServiceCard service={featured} featured />
          <div className="grid gap-6 md:grid-cols-2">
            {rest.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

      <StartCta />
    </main>
  )
}
