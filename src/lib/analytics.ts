// Google Analytics 4. The Measurement ID is public (it ships in the page source anyway).
const GA_MEASUREMENT_ID = 'G-LQ201750BM'

// Google Ads: the account, and the one conversion we count (a finished call booking)
const ADS_ID = 'AW-18663157319'
const ADS_BOOKED_CALL = `${ADS_ID}/4ofECOKop9cdEMfcpMNF`

// Only the live site reports, so local dev, local production builds, and Vercel preview deploys
// don't pollute the data.
const enabled =
  import.meta.env.PROD && typeof window !== 'undefined' && window.location.hostname === 'billingsbuilds.com'

type GtagParams = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

/** Loads gtag.js once. Page views (including client-side route changes) come from GA4 enhanced measurement. */
export function initAnalytics() {
  if (!enabled || typeof window === 'undefined' || window.gtag) return

  const dataLayer = (window.dataLayer = window.dataLayer || [])
  const gtag: (...args: unknown[]) => void = function gtag() {
    // gtag.js expects the raw `arguments` object, not an array
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments)
  }
  window.gtag = gtag
  gtag('js', new Date())
  gtag('config', GA_MEASUREMENT_ID)
  // Remembers which ad click brought the visitor here. No remarketing (the privacy policy says so)
  gtag('config', ADS_ID, { allow_ad_personalization_signals: false })

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`
  document.head.appendChild(script)
}

/** Sends a GA4 event. Never pass personal info (names, emails, phone numbers, messages). */
export function trackEvent(name: string, params?: GtagParams) {
  if (!enabled || typeof window === 'undefined') return
  window.gtag?.('event', name, params)
}

/**
 * A finished call booking: the GA4 event plus the Google Ads conversion. This is the only thing that counts
 * as an ad conversion, so never call it from a button click or a form submission.
 */
export function trackCallBooked() {
  trackEvent('call_booked', { location: 'start_page' })
  trackEvent('conversion', { send_to: ADS_BOOKED_CALL, value: 1, currency: 'USD' })
}

/** Where on the site a button or link lives, so reports show which ones bring in inquiries */
export type CtaLocation =
  | 'nav'
  | 'nav_mobile'
  | 'nav_services_menu'
  | 'mobile_bar'
  | 'hero'
  | 'promo_banner'
  | 'service_hero'
  | 'service_page'
  | 'lead_form'
  | 'contact_page'
  | 'start_cta'
  | 'audit_cta'
  | 'case_study'
  | 'faq'
  | 'blog_post'
  | 'footer'
  | 'not_found'
  | 'start_page'
  | 'start_form_success'
  | 'start_form_error'

/** A button on a service page that scrolls to its audit form */
export function trackAuditClick(location: CtaLocation) {
  trackEvent('audit_cta_click', { location })
}

/** A "Book a Call" button or link to /start (also the offer bar's "Claim") */
export function trackStartClick(location: CtaLocation) {
  trackEvent('start_project_click', { location })
}

/** A tap on the phone number */
export function trackCallClick(location: CtaLocation) {
  trackEvent('call_click', { location })
}

/** A "Book a call" link to the Google Calendar booking page */
export function trackBookClick(location: CtaLocation) {
  trackEvent('book_call_click', { location })
}

export function trackEmailClick(location: CtaLocation) {
  trackEvent('email_click', { location })
}
