import { createRootRouteWithContext, HeadContent, Outlet } from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'

interface RouterContext {
  queryClient: QueryClient
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfessionalService',
      '@id': 'https://billingsbuilds.com/#business',
      name: 'Billings Builds',
      url: 'https://billingsbuilds.com',
      telephone: '+1-816-301-2774',
      logo: 'https://billingsbuilds.com/web-app-manifest-512x512.png',
      image: 'https://billingsbuilds.com/og-image.png',
      description:
        'Hand-built websites, Google and AI search optimization, digital advertising, and website hosting.',
      founder: {
        '@type': 'Person',
        name: 'David Billings',
        jobTitle: 'Founder',
      },
      knowsAbout: [
        'Web Design',
        'Website Development',
        'Search Engine Optimization',
        'Local SEO',
        'AI Search Optimization',
        'Google Ads',
        'Meta Ads',
        'Website Hosting',
      ],
      foundingDate: '2026',
      sameAs: [
        'https://www.linkedin.com/company/billings-builds/',
        'https://www.facebook.com/profile.php?id=61597009964278',
      ],
      areaServed: [
        { '@type': 'Country', name: 'United States' },
        { '@type': 'Place', name: 'Kansas City metropolitan area' },
      ],
      address: { '@type': 'PostalAddress', addressLocality: 'Kansas City', addressCountry: 'US' },
      priceRange: '$$$',
    },
    {
      '@type': 'WebSite',
      '@id': 'https://billingsbuilds.com/#website',
      url: 'https://billingsbuilds.com',
      name: 'Billings Builds',
      description: 'Websites, SEO, GEO & ads',
      publisher: { '@id': 'https://billingsbuilds.com/#business' },
    },
  ],
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { name: 'author', content: 'David Billings' },
      { property: 'og:site_name', content: 'Billings Builds' },
      { property: 'og:locale', content: 'en_US' },
      { property: 'og:image', content: 'https://billingsbuilds.com/og-image.png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: 'Billings Builds: websites, SEO, GEO, and ads' },
      { name: 'twitter:image', content: 'https://billingsbuilds.com/og-image.png' },
      { 'script:ld+json': jsonLd },
    ],
  }),
  component: () => (
    <div className="grain grid-texture min-h-screen bg-background text-foreground">
      {/* Prerendering renders the head separately (entry-server.tsx) */}
      {!import.meta.env.SSR && <HeadContent />}
      <Navbar />
      <Outlet />
      <Footer />
    </div>
  ),
})
