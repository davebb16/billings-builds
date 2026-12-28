// Sale offer shown in the top bar (PromoBar) on every page and as a note above the /start submit
// button. It hides itself after `endsAt`; set `active: false` at the next deploy to remove it for good.
// Changing `id` makes the bar show again for visitors who dismissed an earlier offer.
//
// vite.config.ts reads this file to add a tiny script to every page's <head> that marks <html>
// with data-promo-dismissed / data-promo-expired before the page paints (no flash of the bar).
export const PROMO = {
  active: true,
  id: 'eoy-2026',
  label: 'End-of-year offer:',
  text: '$500 off website projects',
  deadline: 'started by Dec 31.',
  // Dec 31, 11:59 PM America/Chicago (Central Standard Time, UTC-6)
  endsAt: '2026-12-31T23:59:00-06:00',
  endsAtLabel: 'December 31 at 11:59 PM Central',
}

export const PROMO_END_MS = Date.parse(PROMO.endsAt)
export const PROMO_DISMISS_KEY = `promo-dismissed:${PROMO.id}`
