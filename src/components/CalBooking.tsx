import Cal, { getCalApi } from '@calcom/embed-react'
import { useEffect, useState } from 'react'
import { CAL_LINK } from '@/lib/contactInfo'
import { trackCallBooked } from '@/lib/analytics'

const NAMESPACE = 'consultation'
const BRAND_RED = '#dc2626' // red-600, our CtaButton color

/**
 * Step 2 on /start: our Cal.com booking calendar (synced with the Google Workspace calendar), with the
 * name and email from step 1 filled in. Loaded only when step 2 opens (LeadForm imports it lazily), so the
 * Cal.com script never loads for people who don't get that far. Follows the visitor's light/dark setting.
 */
export default function CalBooking({ name, email }: { name: string; email: string }) {
  const [theme] = useState<'dark' | 'light'>(() =>
    window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark',
  )

  useEffect(() => {
    let cancelled = false
    let stopListening: (() => void) | undefined
    void getCalApi({ namespace: NAMESPACE }).then((cal) => {
      if (cancelled) return
      cal('ui', {
        theme,
        hideEventTypeDetails: true, // just the calendar: our heading above it already says what this is
        layout: 'month_view',
        // See-through background and border, so the calendar sits right in our card (no box inside a box)
        cssVarsPerTheme: {
          dark: { 'cal-brand': BRAND_RED, 'cal-bg': 'transparent', 'cal-bg-muted': 'transparent', 'cal-border-booker': 'transparent', 'cal-border-subtle': 'transparent' },
          light: { 'cal-brand': BRAND_RED, 'cal-bg': 'transparent', 'cal-bg-muted': 'transparent', 'cal-border-booker': 'transparent', 'cal-border-subtle': 'transparent' },
        },
      })
      // Counts the booking in GA4 and Google Ads. Never send the booking details themselves
      const onBooked = { action: 'bookingSuccessful' as const, callback: () => trackCallBooked() }
      cal('on', onBooked)
      stopListening = () => cal('off', onBooked)
    })
    return () => {
      cancelled = true
      stopListening?.() // or going back to step 1 and returning would count one booking twice
    }
  }, [theme])

  return (
    <Cal
      namespace={NAMESPACE}
      calLink={CAL_LINK}
      config={{ name, email, theme, layout: 'month_view' }}
      className="min-h-[560px] w-full"
    />
  )
}
