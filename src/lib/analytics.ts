// Google Analytics 4. The Measurement ID is public (it ships in the page source anyway).
const GA_MEASUREMENT_ID = 'G-LQ201750BM'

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

/** Where on the site a CTA lives, so reports show which buttons drive audit requests */
export type CtaLocation =
  | 'nav'
  | 'nav_mobile'
  | 'nav_services_menu'
  | 'hero'
  | 'service_hero'
  | 'audit_cta'
  | 'not_found'
  | 'footer'
  | 'contact_page'
  | 'contact_error'
  | 'service_page'

export function trackAuditClick(location: CtaLocation) {
  trackEvent('audit_cta_click', { location })
}

export function trackEmailClick(location: CtaLocation) {
  trackEvent('email_click', { location })
}
