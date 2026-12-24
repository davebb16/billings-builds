// Every FAQ on the site. /faq shows them all (with FAQPage schema); each service page shows its
// own group and links to /faq.
import type { ServiceId, ServicePath } from '@/lib/services'

export interface Faq {
  question: string
  answer: string
  /** Optional link shown after the answer */
  link?: { label: string; to: ServicePath | '/start' }
  /** Sources for any claims in the answer, shown as small links under it */
  sources?: { label: string; url: string }[]
}

export interface FaqGroup {
  id: 'general' | ServiceId
  heading: string
  faqs: Faq[]
}

export const faqGroups: FaqGroup[] = [
  {
    id: 'general',
    heading: 'Working with us',
    faqs: [
      {
        question: 'Who will I actually work with?',
        answer:
          'David Billings, our founder. He handles your project from the first call to launch and after. No hand-offs to someone you’ve never met.',
      },
      {
        question: 'Can we meet in person?',
        answer:
          'Yes. We’re based in Olathe and meet clients in person anywhere around Kansas City. Calls and video work too if that’s easier.',
      },
      {
        question: 'Do you only work with Kansas City businesses?',
        answer:
          'Most of our clients are in the KC metro, on both sides of the state line. We also take on projects outside the area over video calls.',
      },
      {
        question: 'What kinds of businesses do you work with?',
        answer:
          'Custom home builders, remodelers, landscape and outdoor living companies, med spas, and other businesses where each job is a big decision for the client.',
      },
      {
        question: 'What do you need from me?',
        answer:
          'Photos of your best projects, about an hour to talk through your business, and quick feedback on drafts. We can help write the words on the site.',
      },
    ],
  },
  {
    id: 'websites',
    heading: 'Website design',
    faqs: [
      {
        question: 'How long does a new website take?',
        answer:
          'It depends on how many pages you need and how fast we get photos and feedback. You’ll get a timeline in writing before any work starts.',
      },
      {
        question: 'Do you use WordPress, Wix, or Squarespace?',
        answer:
          'No. We build every site from scratch with React, the same tool Netflix and Airbnb use for their websites. That’s a big part of why our sites load fast.',
        sources: [
          { label: 'Netflix Tech Blog', url: 'https://netflixtechblog.com/modernizing-the-web-playback-ui-1ad2f184a5a0' },
          { label: 'Airbnb Tech Blog', url: 'https://medium.com/airbnb-engineering/moving-airbnb-search-to-react-b85b815e166c' },
        ],
      },
      {
        question: 'Do I own the website?',
        answer:
          'Yes. Once it’s paid for, the site, the content, and the domain are yours. If you ever leave, we’ll help you move them.',
      },
      {
        question: 'Do you host it?',
        answer:
          'Yes. We host it, keep it backed up and secure, and handle small edits like new photos, hours, or prices. Bigger changes get quoted separately.',
      },
      {
        question: 'Can you redesign the site I already have?',
        answer:
          'Yes. We start by looking at what’s working and what isn’t, then build a new site that keeps anything that’s already bringing in business.',
      },
      {
        question: 'Do you use AI to build websites?',
        answer:
          'Yes, where it helps us build a better site faster. Every design, page, and line of copy is still shaped and checked by a person who knows your business.',
      },
    ],
  },
  {
    id: 'ads',
    heading: 'Google & Meta ads',
    faqs: [
      {
        question: 'How much should I spend on ads?',
        answer:
          'It depends on your market and how many jobs you want. We’ll recommend a starting budget before anything runs, and you always decide what you spend.',
      },
      {
        question: 'Should I use Google or Facebook and Instagram?',
        answer:
          'Google reaches people already searching for what you do. Facebook and Instagram reach homeowners before they search, based on where they live. Many businesses use both. We’ll tell you which makes sense for you.',
      },
      {
        question: 'Do I need a new website to run ads?',
        answer:
          'Not always. If your site already turns clicks into calls, we’ll use it. If not, we’ll build landing pages for your ads so you’re not paying for clicks that go nowhere.',
        link: { label: 'See website design', to: '/website-design' },
      },
    ],
  },
  {
    id: 'search',
    heading: 'SEO & AI search',
    faqs: [
      {
        question: 'How long does SEO take to work?',
        answer:
          'Some fixes, like a complete Google Business Profile, can help within weeks. Ranking for competitive searches usually takes a few months of steady work.',
      },
      {
        question: 'Can you guarantee a #1 ranking?',
        answer:
          'No one honestly can, because Google controls the rankings. We fix what’s holding you back and show you the progress every month.',
      },
      {
        question: 'How is AI search different from SEO?',
        answer:
          'SEO gets you into Google’s list of results and onto Maps. AI search gets you named in the answer ChatGPT or Google’s AI Overviews writes. Both reward the same things, so we do them together.',
      },
      {
        question: 'Can you guarantee ChatGPT will recommend me?',
        answer:
          'No. No one controls what AI tools say. We make sure they have accurate, complete info about you and track how that changes over time.',
      },
    ],
  },
]

export function getFaqGroup(id: FaqGroup['id']): FaqGroup {
  const group = faqGroups.find((g) => g.id === id)
  if (!group) throw new Error(`Unknown FAQ group: ${id}`)
  return group
}

/** Starting prices on /faq. Replace each [PRICE] with a real number before launch */
export const investment = {
  intro: 'Every project gets a written quote before any work starts. These are starting points.',
  items: [
    { name: 'New website', price: 'From $1,500', note: 'Most land closer to $4,000. Depends on the number of pages and features.' },
    { name: 'Hosting & care', price: '[PRICE] / month', note: 'Hosting, backups, security, and small edits.' },
    { name: 'Google & Meta ads', price: 'From [PRICE] / month', note: 'Management fee. Your ad spend is separate and paid to Google or Meta.' },
    { name: 'SEO & AI search', price: 'From [PRICE] / month', note: 'Google Business Profile, local SEO, listings, and AI search.' },
  ],
}
