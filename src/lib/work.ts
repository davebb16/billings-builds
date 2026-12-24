// Featured projects on the homepage ("See Our Work" scrolls here). Two or three projects.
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
}

export const work: WorkProject[] = [
  {
    name: 'Dallah Coffee Co.',
    type: 'Coffee cart catering, Kansas City',
    url: '[DALLAH URL]',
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
  {
    name: '[PROJECT NAME]',
    type: '[PROJECT TYPE]',
    url: '[PROJECT URL]',
    concept: true,
  },
]

/** The project shown in the before/after reveal card: the first with a `before` screenshot */
export const showcase = work.find((project) => project.before && project.image)
