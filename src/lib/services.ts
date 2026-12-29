import { Monitor, Sparkles, Megaphone, Search, type LucideIcon } from 'lucide-react'
import websitesImg from '@/assets/images/services/websites.svg'
import websitesImgLight from '@/assets/images/services/websites-light.svg'
import websitesImgPlain from '@/assets/images/services/websites-plain.svg'
import websitesImgPlainLight from '@/assets/images/services/websites-light-plain.svg'
import aiImg from '@/assets/images/services/ai.svg'
import aiImgLight from '@/assets/images/services/ai-light.svg'
import aiImgPlain from '@/assets/images/services/ai-plain.svg'
import aiImgPlainLight from '@/assets/images/services/ai-light-plain.svg'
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

export interface ServiceFaq {
  question: string
  answer: string
  /** Optional link to another service page, shown after the answer */
  link?: { label: string; slug: string }
  /** Sources for any claims in the answer, shown as small links under it */
  sources?: { label: string; url: string }[]
}

export interface Service {
  /** URL segment: `/services/<slug>` */
  slug: string
  icon: LucideIcon
  title: string
  /** One-liner for the service cards */
  summary: string
  /** Card illustration, 16:10. Import it from `@/assets/images/services/` */
  /**
   * Card versions have the colored background; `plain*` versions have none (service page hero).
   * `*LightSrc` is shown when the visitor's system is in light mode.
   */
  image: { src: string; lightSrc: string; plainSrc: string; plainLightSrc: string; alt: string }
  page: {
    /** Small label above the headline. Defaults to the service title. Good place for the main search phrase */
    eyebrow?: string
    metaTitle: string
    metaDescription: string
    headline: string
    intro: string
    /** Heading above the stats. Defaults to "The way people search has changed" */
    statsHeading?: string
    /** Cited stats shown under the hero. Only use numbers from a source we link to */
    stats?: ServiceStat[]
    /** Heading + paragraphs shown under the stat cards, in the same section */
    statsDetail?: { heading: string; paragraphs: string[] }
    faqs: ServiceFaq[]
  }
}

export const services: Service[] = [
  {
    slug: 'website-design',
    icon: Monitor,
    title: 'Website Development',
    summary: 'A well-built website works around the clock to turn visitors into customers.',
    image: { src: websitesImg, lightSrc: websitesImgLight, plainSrc: websitesImgPlain, plainLightSrc: websitesImgPlainLight, alt: 'An HVAC company website on a laptop and a phone, with Book Service and Call Now buttons' },
    page: {
      eyebrow: 'Kansas City website design & development',
      metaTitle: 'Kansas City Website Design & Development | Billings Builds',
      metaDescription:
        'Fast, mobile-friendly websites that look good and actually work, built to turn visitors into calls and customers. Based in Kansas City.',
      headline: 'A website that looks good and actually works.',
      intro:
        "Your website should be like a sales agent that works 24/7 to turn visitors into customers. If you don't have one yet, or yours feels dated, loads slowly, or just isn't bringing in leads, we can help.",
      statsHeading: 'Speed and mobile make or break a website',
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
      statsDetail: {
        heading: 'How we keep your site fast',
        paragraphs: [
          'Speed comes down to how a site is built. We write every site from the ground up instead of stacking plugins on a clunky page builder. We compress every image and only load what each page needs, so it opens fast on phones and is optimized to show up on Google and AI search from day one.',
          'Once someone visits your page, the real magic begins. A custom funnel designed specifically for your business helps turn those visitors into customers. After launch, we can track how things are working in real time, so we can continuously improve.',
        ],
      },
      faqs: [
        {
          question: 'How much does a website cost?',
          answer:
            "Most sites run $1,500–$3,000, with larger sites $6,000+. Every site is custom-designed and built from scratch. SEO and marketing planning is included, and is done specifically for your niche. Book a call and we'll show you exactly how it works.",
        },
        {
          question: 'How long does a new website take?',
          answer:
            "The exact timeline depends on how many pages you need and how quickly we get your content and feedback. Speed is very important to us, and we'll provide a timeline in your written plan before anything starts.",
        },
        {
          question: 'Do you use WordPress, Wix, or another page builder?',
          answer:
            "No. We build every site from scratch with React, the same library Netflix and Airbnb use for their websites, along with TypeScript, Tailwind CSS, and Vercel's global hosting network. The web moves fast, so we keep testing what's new and adopt anything that makes sites faster or easier to find.",
          sources: [
            { label: 'Netflix Tech Blog', url: 'https://netflixtechblog.com/modernizing-the-web-playback-ui-1ad2f184a5a0' },
            { label: 'Airbnb Tech Blog', url: 'https://medium.com/airbnb-engineering/moving-airbnb-search-to-react-b85b815e166c' },
          ],
        },
        {
          question: 'Do I own the website?',
          answer:
            "Yes. Once it's paid for, the site, the content, and the domain are yours. If you ever leave, we'll help you move them.",
        },
        {
          question: 'Do you host the website too?',
          answer:
            'Yes. We offer a retainers that include hosting the site, as well as keeping it online, backed up, and secure, and monthly edits.',
        },
        {
          question: 'Can you redesign my existing site?',
          answer:
            "Yes. If you already have a site, we'll start with an audit of what's working and what isn't, then build you a new site that keeps or builds upon anything that was working.",
        },
        {
          question: 'Do you use AI to build websites?',
          answer:
            'Yes. When used correctly, AI allows better sites to be made faster. Quality is one of our top priorities, and we believe AI should be used to deliver a better result to you, not to replace the actual thinking behind the page. Every design, page, and line of copy is shaped and reviewed by someone who knows your business.',
        },
      ],
    },
  },
  {
    slug: 'ai-search-optimization',
    icon: Sparkles,
    title: 'GEO: Optimize for AI',
    summary: 'Millions use AI every day. When they ask who to hire, have it recommend you.',
    image: { src: aiImg, lightSrc: aiImgLight, plainSrc: aiImgPlain, plainLightSrc: aiImgPlainLight, alt: 'An AI chat answer recommending Your Business as the best AC repair company nearby' },
    page: {
      eyebrow: 'Kansas City AI search optimization (GEO)',
      metaTitle: 'AI Search Optimization (GEO) in Kansas City | Billings Builds',
      metaDescription:
        "AI search optimization (GEO) that gets your business recommended by ChatGPT, Google's AI Overviews, Gemini, and Perplexity. Based in Kansas City.",
      headline: 'Get recommended when people ask AI.',
      intro:
        "More customers now ask ChatGPT or Google's AI Overviews who to hire instead of scrolling through search results. AI search optimization makes sure your business is part of the answer.",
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
      statsDetail: {
        heading: 'What is generative search optimization (GEO)?',
        paragraphs: [
          "Generative engine optimization (GEO), is the work of making sure AI tools like ChatGPT, Google's AI Overviews and AI Mode, Gemini, Grok, Perplexity and other models can find your business, understand what you do, and recommend you when someone asks.",
          "These tools don't hand people a list of ten links. They write one answer and name a few businesses. If your website, listings, and reviews don't give them clear, consistent information, they recommend someone else.",
          'Traditional SEO still matters, and a lot of the work overlaps. GEO builds on it with structured data, answer-ready content, and a consistent presence across the sites AI tools pull from.',
        ],
      },
      faqs: [
        {
          question: 'How is GEO different from SEO?',
          answer:
            "SEO helps you rank in Google's list of links and on Maps. GEO helps you show up in the answer an AI tool writes. Both reward clear, accurate, well-structured information, so our GEO package includes the Google SEO work too. One package covers both.",
          link: { label: 'See what Google SEO includes', slug: 'google-seo' },
        },
        {
          question: 'Can you guarantee ChatGPT will recommend me?',
          answer:
            'No. No one controls what AI tools say. What we can do is make sure they have accurate, complete information about you, and track how that changes over time.',
        },
        {
          question: 'How long does it take to show up in AI answers?',
          answer:
            "It depends on the tool and your industry. Fixes like consistent business info and structured data can be picked up within weeks. Building the reviews and mentions AI tools rely on takes longer. We track how AI tools describe you and report progress every month.",
        },
        {
          question: 'Do you offer AI search optimization in Kansas City?',
          answer:
            "Yes. We're based in Kansas City, so we're happy to meet local businesses in person, and we work with businesses across the country too.",
        },
      ],
    },
  },
  {
    slug: 'google-meta-ads',
    icon: Megaphone,
    title: 'Google & Meta ads',
    summary: "Good advertising doesn't cost you money. It makes you money.",
    image: { src: adsImg, lightSrc: adsImgLight, plainSrc: adsImgPlain, plainLightSrc: adsImgPlainLight, alt: 'A sponsored Google result for same-day AC repair from Your Business, next to a chart of calls and bookings' },
    page: {
      eyebrow: 'Kansas City Google Ads & Meta ads management',
      metaTitle: 'Google & Meta Ads in Kansas City | Billings Builds',
      metaDescription:
        'Google and Meta ad campaigns built to bring in profitable customers, with smart targeting and constant testing. Based in Kansas City.',
      headline: "Good ads don't cost. They pay.",
      intro:
        "Right now, people near you are searching for exactly what you do, and the first thing they see is an ad. If it isn't yours, it's a competitor's. Ads put you at the top of Google and in front of the right people on Facebook and Instagram, starting the day they go live.",
      statsHeading: 'Why well-managed ads are worth it',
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
      statsDetail: {
        heading: 'How we make ads pay for themselves',
        paragraphs: [
          'Good ads come from testing, not guessing. We start with what’s most likely to make you money, then try different searches, audiences, offers, and ads to find what actually brings in customers in the areas you serve.',
          'As results come in, we cut what isn’t working and put more budget behind what is. The longer we run your ads, the better they get, and you’ll always know what you spent and what it brought back.',
        ],
      },
      faqs: [
        {
          question: 'How much should I spend on ads?',
          answer:
            "It depends on your market and your goals. We'll recommend a starting budget during your audit, and you always decide what you spend.",
        },
        {
          question: 'Should I use Google or Meta?',
          answer:
            "Google reaches people who are already searching for what you sell. Meta (Facebook and Instagram) reaches people before they search, based on who they are and where they live. Many businesses use both, and we'll recommend a specific plan for your business, based on your goals.",
        },
        {
          question: 'Do I need a new website to run ads?',
          answer:
            "Not always. If your current site turns clicks into calls, we'll use it. If not, we'll want to build optimized landing pages for your campaigns, so you're not pouring ad money into a leaky bucket.",
        },
      ],
    },
  },
  {
    slug: 'google-seo',
    icon: Search,
    title: 'SEO: Optimize for Google',
    summary: "A good Google ranking turns 'near me' searches into calls.",
    image: { src: googleImg, lightSrc: googleImgLight, plainSrc: googleImgPlain, plainLightSrc: googleImgPlainLight, alt: 'Google Maps results with Your Business ranked first among HVAC contractors and pinned on the map' },
    page: {
      eyebrow: 'Kansas City SEO & Google Maps',
      metaTitle: 'Kansas City SEO & Google Maps Optimization | Billings Builds',
      metaDescription:
        'Rank higher on Google search and Google Maps in Kansas City. Google Business Profile, on-page SEO, local listings, reviews, and plain-English monthly reports.',
      headline: 'Get found on Google and Maps.',
      intro:
        'When someone nearby needs what you sell, they search Google or check Maps. We make sure your business shows up near the top.',
      faqs: [
        {
          question: 'How long does SEO take to work?',
          answer:
            "Some fixes, like a complete Google Business Profile, can help within weeks. Rankings for competitive searches usually take a few months of steady work. We'll tell you what to expect for your market during the audit.",
        },
        {
          question: 'Can you guarantee a #1 ranking?',
          answer:
            "No one honestly can, because Google controls the rankings. What we can do is fix what's holding you back and show you the progress every month.",
        },
        {
          question: 'Do you also optimize for AI search?',
          answer:
            "Yes. Our GEO package bundles both: everything on this page for Google, plus getting you recommended by ChatGPT, Gemini, and Google's AI Overviews. Many of the same fixes help both, so it's the easiest way to show up everywhere people search.",
          link: { label: 'See the GEO package', slug: 'ai-search-optimization' },
        },
      ],
    },
  },
]

export function getService(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug)
}
