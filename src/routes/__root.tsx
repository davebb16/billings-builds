import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { MobileActionBar } from '@/components/MobileActionBar'
import { PromoBar } from '@/components/PromoBar'
import { SITE_URL } from '@/lib/site'

interface RouterContext {
  queryClient: QueryClient
}

// On every page: Google uses this for the site name above search results. The business itself
// (LocalBusiness schema) is described on the homepage, see src/lib/business.ts
const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  // url must match the home page canonical
  url: `${SITE_URL}/`,
  name: 'Billings Builds',
  alternateName: ['Billings Builds LLC', 'BillingsBuilds'],
  description: 'Premium websites for Kansas City builders, remodelers, and high-end service businesses',
  publisher: { '@id': `${SITE_URL}/#business` },
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { name: 'author', content: 'David Billings' },
      { property: 'og:site_name', content: 'Billings Builds' },
      { property: 'og:locale', content: 'en_US' },
      // Link preview image (iMessage, Facebook, LinkedIn, X)
      { property: 'og:image', content: `${SITE_URL}/share-favicon.png` },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '626' },
      { property: 'og:image:alt', content: 'Billings Builds logo' },
      { name: 'twitter:image', content: `${SITE_URL}/share-favicon.png` },
      { 'script:ld+json': websiteJsonLd },
    ],
  }),
  // <HeadContent /> is rendered separately: main.tsx in the browser, entry-server.tsx when prerendering
  component: () => (
    <div className="grain grid-texture min-h-screen bg-background text-foreground">
      <PromoBar />
      <Navbar />
      <Outlet />
      <Footer />
      <MobileActionBar />
    </div>
  ),
})
