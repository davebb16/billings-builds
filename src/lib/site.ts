// Site-wide facts and the helper every route uses for its <head> tags.

export const SITE_URL = 'https://billingsbuilds.com'

/** Where we're based. Shown in the footer and the homepage LocalBusiness schema. No street address */
export const LOCATION = { city: 'Olathe', region: 'KS', label: 'Olathe, KS' } as const

/** Cities listed as the service area in schema. Keep to the KC metro */
export const SERVICE_AREA = [
  'Kansas City, MO',
  'Kansas City, KS',
  'Olathe, KS',
  'Overland Park, KS',
  'Leawood, KS',
  'Lenexa, KS',
  'Shawnee, KS',
  'Prairie Village, KS',
  "Lee's Summit, MO",
  'Independence, MO',
  'Liberty, MO',
  'Parkville, MO',
]

type MetaTag = Record<string, unknown>

interface PageHeadOptions {
  /** Full <title>, including "| Billings Builds" where wanted */
  title: string
  description: string
  /** Path starting with "/", used for the canonical and og:url */
  path: string
  /** Title for link previews, if it should differ from <title> */
  shareTitle?: string
  type?: 'website' | 'article'
  /** JSON-LD object for this page */
  jsonLd?: Record<string, unknown>
}

/** Title, description, canonical, Open Graph and Twitter tags for one page */
export function pageHead({ title, description, path, shareTitle, type = 'website', jsonLd }: PageHeadOptions) {
  const url = `${SITE_URL}${path}`
  const share = shareTitle ?? title
  const meta: MetaTag[] = [
    { title },
    { name: 'description', content: description },
    { property: 'og:type', content: type },
    { property: 'og:title', content: share },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: share },
    { name: 'twitter:description', content: description },
  ]
  if (jsonLd) meta.push({ 'script:ld+json': jsonLd })
  return { meta, links: [{ rel: 'canonical', href: url }] }
}
