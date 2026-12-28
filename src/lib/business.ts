// The LocalBusiness schema for Billings Builds. Added to the homepage's <head>; other pages point
// to it by its @id (`${SITE_URL}/#business`).
import { LOCATION, SERVICE_AREA, SITE_URL } from '@/lib/site'
import { CONTACT_EMAIL, CONTACT_PHONE_HREF } from '@/lib/contactInfo'
import { services } from '@/lib/services'

export const BUSINESS_ID = `${SITE_URL}/#business`

export const businessJsonLd = {
  '@context': 'https://schema.org',
  // ProfessionalService is a type of LocalBusiness
  '@type': 'ProfessionalService',
  '@id': BUSINESS_ID,
  name: 'Billings Builds',
  legalName: 'Billings Builds LLC',
  url: `${SITE_URL}/`,
  telephone: CONTACT_PHONE_HREF.replace('tel:', ''),
  email: CONTACT_EMAIL,
  logo: `${SITE_URL}/web-app-manifest-512x512.png`,
  image: `${SITE_URL}/share-favicon.png`,
  description:
    'Premium websites for Kansas City builders, remodelers, and high-end service businesses, plus Google and Meta ads, SEO, and AI search.',
  slogan: 'Websites that look as good as your work.',
  founder: { '@type': 'Person', name: 'David Billings', jobTitle: 'Founder' },
  foundingDate: '2026',
  // City and state only: no street address on the site
  address: {
    '@type': 'PostalAddress',
    addressLocality: LOCATION.city,
    addressRegion: LOCATION.region,
    addressCountry: 'US',
  },
  areaServed: SERVICE_AREA.map((name) => ({ '@type': 'City', name })),
  knowsAbout: ['Web Design', 'Website Development', 'Local SEO', 'AI Search Optimization', 'Google Ads', 'Meta Ads'],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Services',
    itemListElement: services.map((service) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: service.title, url: `${SITE_URL}/services/${service.slug}` },
    })),
  },
  sameAs: [
    'https://www.linkedin.com/company/billings-builds/',
    'https://www.facebook.com/profile.php?id=61597009964278',
    'https://www.instagram.com/billingsbuilds/',
    'https://www.tiktok.com/@billings.builds7',
  ],
  priceRange: '$$$',
}
