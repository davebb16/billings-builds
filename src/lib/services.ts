import { Monitor, Search, Megaphone, ShieldCheck, type LucideIcon } from 'lucide-react'

export interface ServiceFeature {
  title: string
  description: string
}

export interface ServiceFaq {
  question: string
  answer: string
}

export interface Service {
  /** URL segment: `/services/<slug>` */
  slug: string
  icon: LucideIcon
  title: string
  /** One-liner for the nav dropdown */
  summary: string
  /** Paragraph for the home page card */
  description: string
  tags: string[]
  page: {
    metaTitle: string
    metaDescription: string
    headline: string
    intro: string
    included: ServiceFeature[]
    goodFit: string[]
    faqs: ServiceFaq[]
  }
}

export const services: Service[] = [
  {
    slug: 'website-design',
    icon: Monitor,
    title: 'Build New Websites',
    summary: 'Fast, hand-built sites designed to turn visitors into customers.',
    description:
      'In a world of cheap AI slop websites, ours are designed and built by actual people. We use AI to speed up the busywork, never to replace the thinking. You get a fast, mobile-first site with clear service pages, tap-to-call, and contact forms that land in your inbox.',
    tags: ['Mobile-first', 'Fast load', 'Contact forms', 'Click-to-call'],
    page: {
      metaTitle: 'Website Design for Small Businesses | Billings Builds',
      metaDescription:
        'Hand-built, mobile-first websites for small businesses. Designed and written by people, built to load fast and turn visitors into calls and customers.',
      headline: 'Websites that turn visitors into customers.',
      intro:
        'In a world of cheap AI slop websites, ours are designed and built by actual people. We use AI to speed up the busywork, never to replace the thinking. Every page is written for your business and built to load fast on a phone.',
      included: [
        {
          title: 'Custom design',
          description:
            'Designed around your brand and your customers. No template with your logo swapped in.',
        },
        {
          title: 'Written for your business',
          description:
            'Clear service pages and copy that answer the questions customers ask before they reach out.',
        },
        {
          title: 'Mobile-first and fast',
          description:
            'Most of your visitors are on a phone. Pages load quickly and the important buttons are easy to tap.',
        },
        {
          title: 'Built to convert',
          description:
            'Tap-to-call, contact forms that land in your inbox, and a clear next step on every page.',
        },
        {
          title: 'SEO foundations',
          description:
            'Clean structure, page titles, descriptions, and structured data so Google and AI search can read your site from day one.',
        },
        {
          title: 'You own it',
          description: 'Your domain, your site, your content. If you ever leave, it goes with you.',
        },
      ],
      goodFit: [
        "You don't have a website yet",
        'Your current site looks dated or breaks on phones',
        "People visit your site but don't call or fill out the form",
        "You're stuck on a website builder you've outgrown",
      ],
      faqs: [
        {
          question: 'How long does a new website take?',
          answer:
            'Most sites launch in a few weeks. The exact timeline depends on how many pages you need and how quickly we get your content and feedback. You get a timeline in your written plan before anything starts.',
        },
        {
          question: 'Do I own the website?',
          answer: "Yes. Once it's paid for, the site, the content, and the domain are yours.",
        },
        {
          question: 'Can you redesign my existing site?',
          answer:
            "Yes. We start with an audit of what's working and what isn't, then rebuild it while keeping anything worth keeping.",
        },
        {
          question: 'Do you use AI to build websites?',
          answer:
            'We use AI for busywork like formatting and repetitive code. Design, writing, and decisions about your business are done by people.',
        },
      ],
    },
  },
  {
    slug: 'seo-ai-search',
    icon: Search,
    title: 'Optimize for AI & Google',
    summary: 'Show up on Google, Maps, and when people ask ChatGPT.',
    description:
      'Show up when customers search Google, check Maps, or ask ChatGPT for a recommendation. We handle your Google Business Profile, on-page SEO, local listings, and reviews, and structure your site so AI search tools can understand and cite it.',
    tags: ['Google Search', 'Google Maps', 'AI search', 'Reviews'],
    page: {
      metaTitle: 'SEO & AI Search Optimization for Small Businesses | Billings Builds',
      metaDescription:
        'Get found on Google, Google Maps, and AI tools like ChatGPT. Google Business Profile, on-page SEO, local listings, reviews, and plain-English monthly reports.',
      headline: 'Get found on Google, Maps, and AI search.',
      intro:
        'When someone needs what you sell, they search Google, check Maps, or ask ChatGPT. We make sure your business is one of the answers.',
      included: [
        {
          title: 'Google Business Profile',
          description:
            'Fully filled out, categorized correctly, and kept active with photos, posts, and updates.',
        },
        {
          title: 'On-page SEO',
          description:
            'Page titles, headings, content, and internal links tuned for the searches your customers actually make.',
        },
        {
          title: 'Local listings',
          description:
            'A consistent name, address, and phone number across the directories Google and AI tools check.',
        },
        {
          title: 'Reviews strategy',
          description:
            'A simple process for asking happy customers for reviews, plus guidance on responding to them.',
        },
        {
          title: 'AI search readiness',
          description:
            "Structured data and clear, factual content so tools like ChatGPT, Perplexity, and Google's AI Overviews can understand and cite your business.",
        },
        {
          title: 'Monthly reporting',
          description: 'Rankings, Maps views, calls, and website visits, explained in plain English.',
        },
      ],
      goodFit: [
        "Competitors show up on Google and you don't",
        'Your Google Business Profile is incomplete or unclaimed',
        "You get few reviews, or haven't had one in a while",
        'You want to show up when people ask AI tools for a recommendation',
      ],
      faqs: [
        {
          question: 'How long does SEO take to work?',
          answer:
            "Some fixes, like a complete Google Business Profile, can help within weeks. Rankings for competitive searches usually take a few months of steady work. We'll tell you what to expect for your market during the audit.",
        },
        {
          question: 'What is AI search optimization?',
          answer:
            "Tools like ChatGPT, Perplexity, and Google's AI Overviews answer questions by pulling from websites and listings. We structure your site and listings so those tools find accurate information about your business and can recommend it.",
        },
        {
          question: 'Can you guarantee a #1 ranking?',
          answer:
            "No one honestly can, because Google controls the rankings. What we can do is fix what's holding you back and show you the progress every month.",
        },
      ],
    },
  },
  {
    slug: 'google-meta-ads',
    icon: Megaphone,
    title: 'Google & Meta ads',
    summary: 'Campaigns tracked all the way to calls, bookings, and sales.',
    description:
      'Campaigns built around the customers you actually want, with conversion tracking so you can see which dollars turned into calls, bookings, or sales. We manage the budget and send you a plain-English report every month.',
    tags: ['Google Ads', 'Meta Ads', 'Conversion tracking', 'Monthly reports'],
    page: {
      metaTitle: 'Google & Meta Ads Management for Small Businesses | Billings Builds',
      metaDescription:
        'Google and Meta ad campaigns for small businesses, with conversion tracking that ties every call, form, and booking back to the ad that brought it in.',
      headline: 'Ad spend you can actually track.',
      intro:
        'Google and Meta ads can bring in customers fast, or burn through your budget. We set up campaigns around the customers you want and track every call, form, and booking back to the ad that brought it in.',
      included: [
        {
          title: 'Campaign setup',
          description:
            'Account structure, targeting, keywords, and audiences built around your services and where your customers are.',
        },
        {
          title: 'Ad creative',
          description:
            'Ad copy and visuals written for your customers, then tested and refined over time.',
        },
        {
          title: 'Conversion tracking',
          description:
            'Calls, form fills, and bookings tracked back to the campaign and keyword that drove them.',
        },
        {
          title: 'Landing pages',
          description:
            'Pages built to match each campaign, so the people who click have a reason to reach out.',
        },
        {
          title: 'Ongoing management',
          description:
            "We adjust bids, budgets, and targeting every month based on what's bringing in customers.",
        },
        {
          title: 'Plain-English reports',
          description: "What you spent, what came in, and what we're changing next.",
        },
      ],
      goodFit: [
        'You need more customers soon, not in six months',
        "You've tried ads before and couldn't tell if they worked",
        'Your business is seasonal and you want to turn demand up or down',
        "You're paying for ads and don't understand the reports",
      ],
      faqs: [
        {
          question: 'How much should I spend on ads?',
          answer:
            "It depends on your market and your goals. We'll recommend a starting budget during your audit, and you always decide what you spend.",
        },
        {
          question: 'Should I use Google or Meta?',
          answer:
            "Google reaches people who are already searching for what you sell. Meta (Facebook and Instagram) reaches people before they search, based on who they are and where they live. Many businesses use both, and we'll recommend a mix based on your audit.",
        },
        {
          question: 'Do I need a new website to run ads?',
          answer:
            "Not always. If your current site turns clicks into calls, we'll use it. If not, we'll build focused landing pages for your campaigns.",
        },
      ],
    },
  },
  {
    slug: 'website-hosting',
    icon: ShieldCheck,
    title: 'Hosting & care',
    summary: 'Hosting, backups, security, and edits when you need them.',
    description:
      'We host it, back it up, keep it secure, and make the small changes you text us about. You stay focused on running your business.',
    tags: ['Hosting', 'Backups', 'Security', 'Edits on request'],
    page: {
      metaTitle: 'Website Hosting & Maintenance for Small Businesses | Billings Builds',
      metaDescription:
        'Website hosting, backups, security updates, and edits on request for small businesses. Talk directly to the people who built your site.',
      headline: 'Your website, handled.',
      intro:
        'We host it, back it up, keep it secure, and make the small changes you text us about. You stay focused on running your business.',
      included: [
        {
          title: 'Fast, reliable hosting',
          description: 'Your site runs on modern hosting built for speed, with SSL included.',
        },
        {
          title: 'Backups',
          description: 'Regular backups so your site can be restored if anything goes wrong.',
        },
        {
          title: 'Security & updates',
          description: 'We keep everything up to date and watch for problems before they become outages.',
        },
        {
          title: 'Edits on request',
          description:
            "New photos, updated hours, a new service page. Send us a message and we'll handle it.",
        },
        {
          title: 'Uptime monitoring',
          description: 'If your site goes down, we find out and fix it.',
        },
        {
          title: 'Direct support',
          description: 'You reach the people who built your site, not a ticket queue.',
        },
      ],
      goodFit: [
        "You don't want to think about your website",
        'Your current host is slow or unreliable',
        'Small updates take weeks or cost extra every time',
        'Nobody is sure who has the login to your website',
      ],
      faqs: [
        {
          question: "Can you host a site you didn't build?",
          answer:
            "Often, yes. We'll look at it during your audit and tell you whether it makes sense to move it or rebuild it.",
        },
        {
          question: 'What counts as a small edit?',
          answer:
            'Things like updating text, photos, hours, or prices, or adding a simple page. Bigger changes, like a redesign or new features, get scoped and priced separately.',
        },
        {
          question: 'What if I want to leave?',
          answer: "Your site and domain are yours. We'll help you move them wherever you want.",
        },
      ],
    },
  },
]

export function getService(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug)
}
