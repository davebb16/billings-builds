// Remembers contact details a visitor already typed into one of our forms, so the next form can
// fill them in instead of asking again. Stored only in the visitor's own browser (localStorage);
// nothing here is sent anywhere until they submit a form. Mentioned in the privacy policy, Section 1.

export interface VisitorInfo {
  firstName?: string
  lastName?: string
  email?: string
  phone?: string
  businessName?: string
  website?: string
}

const STORAGE_KEY = 'bb-visitor'

export function getVisitorInfo(): VisitorInfo {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? (parsed as VisitorInfo) : {}
  } catch {
    // Prerendering (no window), private browsing, or storage blocked: just don't prefill
    return {}
  }
}

/** Merges in the non-empty values, keeping anything saved earlier */
export function saveVisitorInfo(info: VisitorInfo) {
  try {
    const filled = Object.fromEntries(Object.entries(info).filter(([, value]) => value?.trim()))
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...getVisitorInfo(), ...filled }))
  } catch {
    // Storage unavailable: forms still work, they just won't remember
  }
}
