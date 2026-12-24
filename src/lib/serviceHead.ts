// Kept out of ServicePage.tsx on purpose: route head() code ships in the main bundle, so importing
// it from the page component would pull the whole service page layout into every page's JavaScript
import type { Service } from '@/lib/services'
import { pageHead, SITE_URL } from '@/lib/site'
import { BUSINESS_ID } from '@/lib/business'

/** <head> for a service page: title, description, Service + BreadcrumbList schema */
export function serviceHead(service: Service) {
  const { name, path, page } = service
  const url = `${SITE_URL}${path}`
  return pageHead({
    title: page.metaTitle,
    description: page.metaDescription,
    path,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          name,
          serviceType: page.eyebrow,
          description: page.metaDescription,
          url,
          provider: { '@type': 'ProfessionalService', '@id': BUSINESS_ID, name: 'Billings Builds', url: `${SITE_URL}/` },
          areaServed: { '@type': 'Place', name: 'Kansas City metropolitan area' },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name, item: url },
          ],
        },
      ],
    },
  })
}
