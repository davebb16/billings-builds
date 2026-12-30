// Featured projects on the homepage ("See Our Work" scrolls here). Two or three projects.
import aetherComfort800 from '@/assets/images/work/aether-comfort-800.webp'
import aetherComfort1600 from '@/assets/images/work/aether-comfort-1600.webp'
import crWindowCleaners800 from '@/assets/images/work/cr-window-cleaners-800.webp'
import crWindowCleaners1600 from '@/assets/images/work/cr-window-cleaners-1600.webp'
import dallahBefore800 from '@/assets/images/work/dallah-coffee-before-800.webp'
import dallahBefore1600 from '@/assets/images/work/dallah-coffee-before-1600.webp'
import dallahAfter800 from '@/assets/images/work/dallah-coffee-after-800.webp'
import dallahAfter1600 from '@/assets/images/work/dallah-coffee-after-1600.webp'

export interface WorkProject {
  name: string
  /** Kind of business, shown under the name */
  type: string
  /** Live site. Leave a [BRACKETED] placeholder until it's real: the card only links to http(s) URLs */
  url: string
  /** Screenshot, 1600×952 (about 5:3). Leave out to show an empty placeholder frame */
  image?: { src: string; srcSet: string; alt: string }
  /**
   * Screenshot of the client's old site, same size and crop as `image`. A project with one becomes
   * the reveal card (old site, transforms into the new one) right after the homepage hero (the first one that has it). Both
   * screenshots must be `width`×`height`
   */
  before?: { src: string; srcSet: string; alt: string; width: number; height: number }
  /** A design made to show what we'd do, not a paying client's live site */
  concept?: boolean
  /** Short case study for the homepage: what they needed, what we built, how it went */
  /**
   * Case study on the homepage: the story (one short paragraph), a caption for the before/after, and
   * what changed on the first screen a visitor sees (shown as a Before / After table)
   */
  story?: {
    /** The story, one string per paragraph */
    intro: string[]
    caption: string
    /** Before/after table rows: what was wrong, and what we did about it */
    fixes: { label: string; before: string; after: string }[]
    /** The client's Google review, word for word (paragraphs as separate strings) */
    review?: { author: string; business: string; rating: number; paragraphs: string[] }
  }
}

// Order = the home hero's screenshots: left, middle (in front), right
export const work: WorkProject[] = [
  {
    name: 'Aether Comfort Heating & Air',
    type: 'Heating and cooling, Kansas City',
    url: '[AETHER COMFORT URL]',
    image: {
      src: aetherComfort1600,
      srcSet: `${aetherComfort800} 800w, ${aetherComfort1600} 1600w`,
      alt: 'Aether Comfort Heating & Air homepage: a "Same-day HVAC repair in Kansas City" headline over a photo of a technician working on an AC unit, with a Call Now button and a quick estimate form',
    },
    concept: true,
  },
  {
    name: 'Dallah Coffee Co.',
    type: 'Coffee cart catering, Kansas City',
    url: 'https://www.dallahcoffeeco.com',
    image: {
      src: dallahAfter1600,
      srcSet: `${dallahAfter800} 800w, ${dallahAfter1600} 1600w`,
      alt: 'Dallah Coffee Co. new homepage: an "Elevate your event" headline over a patterned cream background, Get a Quote button, and their black and gold coffee cart',
    },
    before: {
      src: dallahBefore1600,
      srcSet: `${dallahBefore800} 800w, ${dallahBefore1600} 1600w`,
      alt: 'Dallah Coffee Co. old homepage: a serif "Your Event Deserves Something Special" headline and paragraphs on a beige photo of an espresso setup',
      width: 1600,
      height: 1040,
    },
    // Drafts for David to edit. The table rows describe the two screenshots
    story: {
      intro: [
        'Dallah Coffee Co. is a family-owned mobile coffee catering business based out of Kansas City. After they requested a new site, we audited their original Squarespace site, and found clear issues with accessibility, SEO, performance, and conversion. We designed, built, and launched their fully custom site in under a week.'
      ],
      caption: 'Before: screenshot taken after Ahmad reached out. After: the live site at dallahcoffeeco.com, December 2026.',
      // Word for word from Ahmad's review on our Google Business Profile
      review: {
        author: 'Ahmad',
        business: 'Dallah Coffee Co.',
        rating: 5,
        paragraphs: [
          'I had an amazing experience working with David at Billing Builds on our Dallah Coffee Co. website. His professionalism, attention to detail, creativity, and quick turnaround truly exceeded my expectations. He took the time to understand our vision and brought it to life beautifully. The entire process was smooth, and the quality of his work speaks for itself.',
          "If you're looking for someone who genuinely cares about your business and delivers exceptional results, I highly recommend Billing Builds. Thank you, David, for your incredible work!",
        ],
      },
      fixes: [
        {
          label: 'Load Speed',
          before: '5.6s. This hurt SEO and frustrated visitors',
          after: '0.9s. Load time improved by over 80%',
        },
        {
          label: 'Accessibility',
          before: 'Poor. Similar text and background colors made things difficult to read',
          after: 'Excellent. The text meets accessibility standards, helping both users and Google rankings',
        },
        {
          label: 'Call-to-Action',
          before: 'The button was low contrast and hard to find',
          after: 'One clear, high-contrast call-to-action button',
        },
        {
          label: 'Keyword Strategy',
          before: 'None. The site was rarely shown in Google search',
          after: 'Custom keyword strategy for this niche, with the site optimized to target those keywords',
        },
      ],
    },
  },
  {
    name: 'C&R Window Cleaners',
    type: 'Window cleaning, Kansas City',
    url: '[C&R URL]',
    image: {
      src: crWindowCleaners1600,
      srcSet: `${crWindowCleaners800} 800w, ${crWindowCleaners1600} 1600w`,
      alt: 'C&R Window Cleaners homepage: a large monogram logo over a photo of reflective office windows, with a Get a Free Quote button',
    },
  },
]

/** The project shown in the before/after reveal card: the first with a `before` screenshot */
export const showcase = work.find((project) => project.before && project.image)
