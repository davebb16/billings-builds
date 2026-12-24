import { Monitor, Megaphone, Search, type LucideIcon } from 'lucide-react'
import websitesImg from '@/assets/images/services/websites.svg'
import websitesImgLight from '@/assets/images/services/websites-light.svg'
import websitesImgPlain from '@/assets/images/services/websites-plain.svg'
import websitesImgPlainLight from '@/assets/images/services/websites-light-plain.svg'
import adsImg from '@/assets/images/services/ads.svg'
import adsImgLight from '@/assets/images/services/ads-light.svg'
import adsImgPlain from '@/assets/images/services/ads-plain.svg'
import adsImgPlainLight from '@/assets/images/services/ads-light-plain.svg'
import googleImg from '@/assets/images/services/google.svg'
import googleImgLight from '@/assets/images/services/google-light.svg'
import googleImgPlain from '@/assets/images/services/google-plain.svg'
import googleImgPlainLight from '@/assets/images/services/google-light-plain.svg'

export interface ServiceStat {
  value: string
  label: string
  /** Who published it, shown under the stat, e.g. "Pew Research Center, 2026" */
  source: string
  url: string
}

export type ServiceId = 'websites' | 'ads' | 'search'
export type ServicePath = '/website-design' | '/ads' | '/seo-ai-search'

export interface Service {
  id: ServiceId
  /** Each service has its own route file at this path */
  path: ServicePath
  icon: LucideIcon
  /** Name in the nav, footer, and FAQ group headings */
  name: string
  /** Shorter or different label for the Navbar only; falls back to `name` */
  navName?: string
  /** One line for the homepage service cards */
  summary: string
  /**
   * Illustration, 16:10. Card versions have the colored background (homepage), `plain*` versions have
   * none (service page hero). `*LightSrc` is shown when the visitor's system is in light mode.
   */
  image: { src: string; lightSrc: string; plainSrc: string; plainLightSrc: string; alt: string }
  page: {
    /** Small red label above the headline. Good place for the main search phrase */
    eyebrow: string
    metaTitle: string
    metaDescription: string
    headline: string
    intro: string
    /** "What you get" list */
    included: { title: string; text: string }[]
    statsHeading: string
    /** Cited stats. Only use numbers from a source we link to */
    stats: ServiceStat[]
    /** Heading + short paragraphs under the stats */
    detail: { heading: string; paragraphs: string[] }
  }
}

export const services: Service[] = [
  {
    id: 'websites',
    path: '/website-design',
    icon: Monitor,
    name: 'Website Design',
    summary: 'Custom websites that show off your work and turn visitors into calls.',
    image: {
      src: websitesImg,
      lightSrc: websitesImgLight,
      plainSrc: websitesImgPlain,
      plainLightSrc: websitesImgPlainLight,
      alt: 'A service company website on a laptop and a phone, with Book Service and Call Now buttons',
    },
    page: {
      eyebrow: 'Kansas City website design',
      metaTitle: 'Website Design for Kansas City Builders & Remodelers | Billings Builds',
      metaDescription:
        'Custom websites for Kansas City home builders, remodelers, and high-end service businesses. Fast on phones, built to show off your work and bring in calls.',
      headline: 'Your work is custom. Your website should be too.',
      intro:
        'People hiring a builder or remodeler look you up before they ever call. We build websites that show off your projects, load fast on a phone, and make it easy to reach you.',
      included: [
        { title: 'Custom design', text: 'Built around your brand and your projects. No templates.' },
        { title: 'Project galleries', text: 'Big, sharp photos of your best work that still load fast.' },
        { title: 'Fast on phones', text: 'Most visitors are on a phone. Every page is built for that first.' },
        { title: 'Set up for Google', text: 'Page titles, local info, and search data done right from day one.' },
        { title: 'Easy to contact you', text: 'Call and quote buttons where people look for them, on every page.' },
        { title: 'Hosting and care', text: 'We host it, back it up, and handle small edits like photos and hours.' },
      ],
      statsHeading: 'Speed and phones make or break a website',
      stats: [
        {
          value: '60.9%',
          label: 'of web traffic comes from phones',
          source: 'StatCounter, 2026',
          url: 'https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet',
        },
        {
          value: '53%',
          label: 'of mobile visits are abandoned if a page takes longer than 3 seconds to load',
          source: 'Google, 2016',
          url: 'https://www.thinkwithgoogle.com/_qs/documents/2340/bc22e_The_Need_for_Mobile_Speed_-_FINAL_1.pdf',
        },
        {
          value: '+32%',
          label: 'chance a visitor leaves as load time goes from 1 second to 3 seconds',
          source: 'Google/SOASTA, 2017',
          url: 'https://www.thinkwithgoogle.com/_qs/documents/1632/au-mobile-page-speed-new-industry-benchmarks.pdf',
        },
        {
          value: '3x',
          label: 'higher conversion rate for a site that loads in 1 second vs. 5 seconds',
          source: 'Portent, 2022',
          url: 'https://portent.com/blog/analytics/research-site-speed-hurting-everyones-revenue.htm',
        },
      ],
      detail: {
        heading: 'How we keep your site fast',
        paragraphs: [
          'Speed comes down to how a site is built. We write every site from scratch instead of stacking plugins on a page builder. Photos are compressed and sized for each screen, and each page only loads what it needs.',
          'After launch, we watch how people use the site: which pages they visit, where they call from, and where they drop off. Then we fix what slows them down.',
        ],
      },
    },
  },
  {
    id: 'ads',
    path: '/ads',
    icon: Megaphone,
    name: 'Google & Meta Ads',
    navName: 'Ads for Service Businesses',
    summary: 'Get in front of homeowners who are ready to hire.',
    image: {
      src: adsImg,
      lightSrc: adsImgLight,
      plainSrc: adsImgPlain,
      plainLightSrc: adsImgPlainLight,
      alt: 'A sponsored Google result for a local service company, next to a chart of calls and bookings',
    },
    page: {
      eyebrow: 'Google Ads & Meta ads',
      metaTitle: 'Google & Meta Ads Management in Kansas City | Billings Builds',
      metaDescription:
        'Google, Facebook, and Instagram ads for Kansas City builders, remodelers, and service businesses. Clear budgets, real leads, and a monthly report you can read.',
      headline: "Good ads don't cost. They pay.",
      intro:
        'Right now, people near you are searching for what you do, and the first thing they see is an ad. Ads put you at the top of Google and in front of homeowners on Facebook and Instagram, starting the day they go live.',
      included: [
        { title: 'Google search ads', text: 'Show up at the top when people search for your service in your area.' },
        { title: 'Facebook & Instagram ads', text: 'Put your best projects in front of homeowners in the neighborhoods you work.' },
        { title: 'Landing pages', text: 'Ad clicks go to a page built to get a call or quote request.' },
        { title: 'Call and form tracking', text: 'You see which ads brought in which leads.' },
        { title: 'Ongoing testing', text: 'We cut what isn’t working and spend more on what is.' },
        { title: 'Monthly report', text: 'What you spent and what it brought in, in plain English.' },
      ],
      statsHeading: 'Why well-run ads are worth it',
      stats: [
        {
          value: '$2',
          label: 'in profit for every $1 businesses spend on Google Ads, on average, by Google’s estimate',
          source: 'Google Economic Impact',
          url: 'https://economicimpact.google/methodology',
        },
        {
          value: '3.64B',
          label: 'people use Facebook, Instagram, WhatsApp, or Messenger every day',
          source: 'Meta, 2026',
          url: 'https://www.prnewswire.com/news-releases/meta-reports-third-quarter-2026-results-302915964.html',
        },
        {
          value: '8.05%',
          label: 'of clicks on home service ads on Google turn into a lead',
          source: 'WordStream, 2026',
          url: 'https://www.wordstream.com/blog/2026-google-ads-benchmarks',
        },
        {
          value: '$90.92',
          label: 'average cost per lead for home service businesses on Google Ads',
          source: 'WordStream, 2026',
          url: 'https://www.wordstream.com/blog/2026-google-ads-benchmarks',
        },
      ],
      detail: {
        heading: 'How we make ads pay for themselves',
        paragraphs: [
          'We start with the searches and audiences most likely to turn into jobs, then test different ads, offers, and areas to find what brings in real customers.',
          'As results come in, we move budget to what works. The longer ads run, the better they get, and you always know what you spent and what came back.',
        ],
      },
    },
  },
  {
    id: 'search',
    path: '/seo-ai-search',
    icon: Search,
    name: 'SEO & AI Search',
    summary: 'Show up on Google, Maps, and ChatGPT when people look for you.',
    image: {
      src: googleImg,
      lightSrc: googleImgLight,
      plainSrc: googleImgPlain,
      plainLightSrc: googleImgPlainLight,
      alt: 'Google Maps results with Your Business ranked first and pinned on the map',
    },
    page: {
      eyebrow: 'SEO, Google Maps & AI search',
      metaTitle: 'SEO & AI Search for Kansas City Businesses | Billings Builds',
      metaDescription:
        'Show up on Google, Google Maps, and in ChatGPT answers when Kansas City homeowners look for what you do. Google Business Profile, local SEO, and AI search.',
      headline: 'Get found on Google, Maps, and AI.',
      intro:
        'Before most people call a builder or remodeler, they search Google, check Maps, or ask ChatGPT who’s good. We make sure your business comes up, with the right info and reviews behind it.',
      included: [
        { title: 'Google Business Profile', text: 'Set up and kept current: categories, service areas, photos, and posts.' },
        { title: 'Local SEO on your site', text: 'Pages and titles that match what people in your area search for.' },
        { title: 'Listings', text: 'The same name, phone, and details on every directory that matters.' },
        { title: 'Reviews', text: 'A simple way to ask happy clients for Google reviews.' },
        { title: 'AI search', text: 'Clear, structured info so ChatGPT, Gemini, and Google’s AI Overviews can recommend you.' },
        { title: 'Monthly report', text: 'Where you rank, what changed, and what we’re doing next.' },
      ],
      statsHeading: 'How people find a business has changed',
      stats: [
        {
          value: '1.2B',
          label: 'people use ChatGPT every week',
          source: 'OpenAI, 2026',
          url: 'https://openai.com/index/devday-2026-recap/',
        },
        {
          value: '2.5B+',
          label: "people a month see Google's AI Overviews at the top of search results",
          source: 'Google, 2026',
          url: 'https://blog.google/innovation-and-ai/sundar-pichai-io-2026/',
        },
        {
          value: '45%',
          label: 'of US consumers asked AI for a local business recommendation last year, up from 6%',
          source: 'BrightLocal, 2026',
          url: 'https://www.brightlocal.com/research/lcrs-ai-trust/',
        },
        {
          value: '63%',
          label: 'of people who use AI for local recommendations trust the businesses it suggests',
          source: 'BrightLocal, 2026',
          url: 'https://www.brightlocal.com/research/lcrs-ai-trust/',
        },
      ],
      detail: {
        heading: 'SEO and AI search are one job',
        paragraphs: [
          'Google ranks pages in a list. AI tools like ChatGPT write one answer and name a few businesses. Both pick the businesses with clear, consistent info and good reviews across the web.',
          'So we do both together: your Google Business Profile, your website, your listings, and the structured data AI tools read. One plan, one monthly report.',
        ],
      },
    },
  },
]

export function getService(id: ServiceId): Service {
  const service = services.find((s) => s.id === id)
  if (!service) throw new Error(`Unknown service: ${id}`)
  return service
}
