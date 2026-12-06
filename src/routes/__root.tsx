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
      email: 'dbillings100@gmail.com',
      description:
        'Hand-built websites, Google and AI search optimization, digital advertising, and website hosting for small businesses.',
      founder: {
        '@type': 'Person',
        name: 'David Billings',
        email: 'dbillings100@gmail.com',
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
      areaServed: 'Worldwide',
      priceRange: '$$$',
    },
    {
      '@type': 'WebSite',
      '@id': 'https://billingsbuilds.com/#website',
      url: 'https://billingsbuilds.com',
      name: 'Billings Builds',
      description: 'Websites, SEO & ads for small businesses',
      publisher: { '@id': 'https://billingsbuilds.com/#business' },
    },
  ],
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
      { name: 'author', content: 'David Billings' },
      { name: 'theme-color', content: '#09090B' },
      { property: 'og:site_name', content: 'Billings Builds' },
      { property: 'og:locale', content: 'en_US' },
      { 'script:ld+json': jsonLd },
    ],
    links: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
  }),
  component: () => (
    <div className="grain min-h-screen bg-background text-foreground">
      <HeadContent />
      <Navbar />
      <Outlet />
      <Footer />
    </div>
  ),
})
