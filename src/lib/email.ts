import { CONTACT_EMAIL } from '@/lib/contactInfo'

// EmailJS keys (set in .env.local, and on the host for deployed builds: they're baked in at build time)
const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID ?? ''
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? ''
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY ?? ''

/** Sends one email through the shared EmailJS template. Throws (and logs why) if it fails. */
export async function sendEmail(params: Record<string, string>) {
  const missing = Object.entries({
    VITE_EMAILJS_SERVICE_ID: SERVICE_ID,
    VITE_EMAILJS_TEMPLATE_ID: TEMPLATE_ID,
    VITE_EMAILJS_PUBLIC_KEY: PUBLIC_KEY,
  })
    .filter(([, value]) => !value)
    .map(([key]) => key)
  if (missing.length) {
    const error = new Error(`EmailJS is not configured. Missing: ${missing.join(', ')}`)
    console.error('[email]', error.message)
    throw error
  }

  try {
    // Loaded on first send, so pages with a form don't download EmailJS up front
    const { default: emailjs } = await import('@emailjs/browser')
    await emailjs.send(SERVICE_ID, TEMPLATE_ID, { ...params, to_email: CONTACT_EMAIL }, PUBLIC_KEY)
  } catch (error) {
    // EmailJS rejects with { status, text } explaining what went wrong (bad key, template, Gmail connection…)
    console.error('[email] EmailJS send failed:', error)
    throw error
  }
}
