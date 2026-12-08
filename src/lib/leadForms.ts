// Step 2 questionnaires for the lead form. Step 1 already asks for name, business name, website,
// and phone, so don't ask for those again here, or for anything step 1 already answers (like
// whether they have a site). Don't ask for email either.
// Keep each set short: 3–5 mostly multiple-choice questions to qualify the lead, not a full brief.

export type LeadFormType =
  | 'audit'
  | 'website-design'
  | 'ai-search-optimization'
  | 'google-meta-ads'
  | 'google-seo'

interface BaseQuestion {
  /** Field name, unique within a form */
  id: string
  label: string
  required?: boolean
  /** Half width on larger screens, so two short questions can share a row */
  half?: boolean
  /** Starts a new section with this heading, above this question */
  section?: string
  /** Only show (and require) this question when another question has this answer */
  showIf?: { id: string; equals: string }
}

export interface TextQuestion extends BaseQuestion {
  kind: 'text' | 'textarea'
  placeholder?: string
  /** Mobile keyboard hint, e.g. 'numeric' for numbers */
  inputMode?: 'numeric' | 'text'
}

export interface ChoiceQuestion extends BaseQuestion {
  /** `choice` picks one option, `multi` picks any number */
  kind: 'choice' | 'multi'
  options: string[]
}

export type LeadQuestion = TextQuestion | ChoiceQuestion

export interface LeadFormDefinition {
  type: LeadFormType
  /** Shown in the contact page picker and in the lead email */
  label: string
  /** Heading above the first question. Later questions can start their own section */
  heading: string
  questions: LeadQuestion[]
}

const industry: TextQuestion = {
  id: 'industry',
  kind: 'text',
  label: 'What does your business do?',
  placeholder: 'e.g. HVAC, roofing, plumbing',
  required: true,
}

const serviceArea: TextQuestion = {
  id: 'serviceArea',
  kind: 'text',
  label: 'Where do you serve?',
  placeholder: 'City, region, or radius',
}

// Shared by the website, GEO, and ads forms. Half width, so they sit side by side
const monthlyRevenue: ChoiceQuestion = {
  id: 'monthlyRevenue',
  kind: 'choice',
  label: 'Monthly revenue',
  required: true,
  half: true,
  options: [
    'Under $25,000',
    '$25,000–$100,000',
    '$100,000–$250,000',
    '$250,000–$1M',
    '$1M+',
    'Prefer not to say',
  ],
}

const customerValue: ChoiceQuestion = {
  id: 'customerValue',
  kind: 'choice',
  label: 'Average customer value',
  required: true,
  half: true,
  options: ['Under $500', '$500–$2,500', '$2,500–$10,000', '$10,000+', 'Not sure'],
}

export const leadForms: Record<LeadFormType, LeadFormDefinition> = {
  audit: {
    type: 'audit',
    label: 'Free marketing audit',
    heading: 'Tell us about your business',
    questions: [
      industry,
      serviceArea,
      {
        id: 'frustration',
        kind: 'multi',
        label: 'What’s frustrating you most?',
        required: true,
        options: [
          'Not enough calls',
          'Calls aren’t good fits',
          'Not showing up on Google',
          'Not showing up in AI search',
          'Website feels outdated',
          'Ads aren’t paying off',
          'Not sure',
        ],
      },
    ],
  },

  'website-design': {
    type: 'website-design',
    label: 'Website',
    heading: 'What you’re looking for',
    // Whether they have a site already comes from step 1's "Current website" field
    questions: [
      {
        id: 'mustHaves',
        kind: 'multi',
        label: 'Any must-haves?',
        options: [
          'Landing page',
          'Contact form',
          'Online booking',
          'Financing info',
          'Service-area pages',
          'Reviews & testimonials',
          'Blog',
          'Not sure yet',
        ],
      },
      {
        id: 'rush',
        kind: 'choice',
        label: 'Are you in a rush to get it live?',
        required: true,
        options: ['Yes', 'No'],
      },
      {
        id: 'rushDays',
        kind: 'text',
        label: 'How many business days do you need it in?',
        placeholder: 'e.g. 10',
        inputMode: 'numeric',
        required: true,
        showIf: { id: 'rush', equals: 'Yes' },
      },
      { ...monthlyRevenue, section: 'Tell us about your business' },
      customerValue,
    ],
  },

  'ai-search-optimization': {
    type: 'ai-search-optimization',
    label: 'GEO: Optimize for AI',
    heading: 'Current AI results',
    questions: [
      {
        id: 'checkedAi',
        kind: 'choice',
        label: 'Have you asked ChatGPT about your business?',
        required: true,
        options: [
          'Yes, and we don’t come up',
          'Yes, and the info is wrong',
          'Yes, and we show up',
          'Not yet',
        ],
      },
      {
        id: 'competitors',
        kind: 'text',
        label: 'Who are your top competitors?',
        placeholder: 'Names or websites',
      },
      { ...industry, half: true, section: 'Tell us about your business' },
      { ...serviceArea, half: true },
      monthlyRevenue,
      customerValue,
    ],
  },

  'google-meta-ads': {
    type: 'google-meta-ads',
    label: 'Google & Meta ads',
    heading: 'Tell us about your ads',
    questions: [
      {
        id: 'currentAds',
        kind: 'multi',
        label: 'Are you running ads now?',
        required: true,
        options: [
          'Google Ads',
          'Local Services Ads',
          'Facebook & Instagram',
          'Something else',
          'Not right now',
        ],
      },
      {
        id: 'adBudget',
        kind: 'choice',
        label: 'Monthly ad budget',
        required: true,
        options: ['Under $1,000', '$1,000–$3,000', '$3,000–$10,000', '$10,000+', 'Not sure yet'],
      },
      {
        id: 'capacity',
        kind: 'choice',
        label: 'Can you handle more calls right now?',
        required: true,
        options: ['Yes, we have room', 'Depends on the season', 'We’re booked, but want to grow'],
      },
      { ...industry, half: true, section: 'Tell us about your business' },
      { ...serviceArea, half: true },
      monthlyRevenue,
      customerValue,
    ],
  },

  'google-seo': {
    type: 'google-seo',
    label: 'SEO: Optimize for Google',
    heading: 'Tell us where you rank',
    questions: [
      {
        id: 'businessProfile',
        kind: 'choice',
        label: 'Do you have a Google Business Profile?',
        required: true,
        options: ['Yes', 'No', 'Not sure'],
      },
      {
        id: 'reviews',
        kind: 'choice',
        label: 'About how many Google reviews?',
        required: true,
        options: ['Under 25', '25–100', '100–300', '300+'],
      },
      {
        id: 'rankFor',
        kind: 'text',
        label: 'Top services you want to rank for',
        placeholder: 'e.g. AC repair, furnace install',
      },
      serviceArea,
      {
        id: 'currentAgency',
        kind: 'choice',
        label: 'Working with an SEO company now?',
        options: ['Yes', 'No', 'We used to'],
      },
    ],
  },
}

/** Order of the options in the contact page picker */
export const leadFormOrder: LeadFormType[] = [
  'audit',
  'website-design',
  'ai-search-optimization',
  'google-meta-ads',
  'google-seo',
]

export function isLeadFormType(value: unknown): value is LeadFormType {
  return typeof value === 'string' && value in leadForms
}
