// Public contact details, used everywhere on the site. Change them here only.
export const CONTACT_EMAIL = 'david@billingsbuilds.com'
export const CONTACT_PHONE = '(816) 301-2774'
export const CONTACT_PHONE_HREF = 'tel:+18163012774'

// Google Business Profile reviews link (Google Business Profile > "Ask for reviews" or the
// "Reviews" link on Google Maps). The homepage rating only links once this is a real URL.
export const GOOGLE_REVIEWS_URL = 'https://www.google.com/maps/place/Billings+Builds/@39.0757385,-94.920887,106928m/data=!3m1!1e3!4m8!3m7!1s0x243e8b5ac92c58f1:0xbee0179a826ed331!8m2!3d39.0762045!4d-94.5905635!9m1!1b1!16s%2Fg%2F11_221k93_'

// BBB business profile (bbb.org/us/.../profile/...). The footer badge only links once this is a real URL.
export const BBB_PROFILE_URL = 'https://www.bbb.org/us/mo/harrisonville/profile/digital-marketing/billings-builds-llc-0714-1000090571'
// The official accredited-business seal, served by BBB (their seal code: it has to load from BBB and link to the profile)
export const BBB_SEAL_SRC = 'https://seal-nebraska.bbb.org/seals/blue-seal-69-145-bbb-1000090571.png'

// Cal.com booking page (synced with the Google Workspace calendar: it checks it for conflicts and adds
// bookings to it). Step 2 of the /start form embeds it; "Book a call" links only show once this is a real URL.
export const BOOKING_URL = 'https://cal.com/david-b-571spl/website-consultation'

/** The part of BOOKING_URL after cal.com/, which the Cal.com embed takes */
export const CAL_LINK = BOOKING_URL.replace('https://cal.com/', '')
