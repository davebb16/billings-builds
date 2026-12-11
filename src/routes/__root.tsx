import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'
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
      image: 'https://billingsbuilds.com/share-favicon.png',
      description:
        'Modern websites, Google and AI search optimization, digital advertising, and website hosting.',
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
        'https://www.instagram.com/billingsbuilds/',
        'https://www.tiktok.com/@billings.builds7',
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
      // Google uses this for the site name above search results. url must match the home page canonical
      url: 'https://billingsbuilds.com/',
      name: 'Billings Builds',
      alternateName: ['Billings Builds LLC', 'BillingsBuilds'],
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
      // Link preview image (iMessage, Facebook, LinkedIn, X)
      { property: 'og:image', content: 'https://billingsbuilds.com/share-favicon.png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '626' },
      { property: 'og:image:alt', content: 'Billings Builds logo' },
      { name: 'twitter:image', content: 'https://billingsbuilds.com/share-favicon.png' },
      { 'script:ld+json': jsonLd },
    ],
  }),
  // <HeadContent /> is rendered separately: main.tsx in the browser, entry-server.tsx when prerendering
  component: () => (
    <div className="grain grid-texture min-h-screen bg-background text-foreground">
      <Navbar />
      <Outlet />
      <Footer />
    </div>
  ),
})
