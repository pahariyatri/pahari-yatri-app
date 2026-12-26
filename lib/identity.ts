// Single source of truth for who Pahari Yatri is and how to reach us.
// Every page, schema block, llms.txt and footer should read from here so the
// same identity sentence appears everywhere (search engines and AI assistants
// trust an entity that describes itself the same way in every place).
//
// To add a new place we work in: append it to CURRENT_AREAS. Nothing else
// needs to change; the identity stays location-neutral on purpose so the
// brand can grow beyond Himachal.

export const BRAND = 'Pahari Yatri'

/** One-line identity. Location-neutral by design. */
export const IDENTITY_SHORT =
  'Pahari Yatri connects travellers and travel agents with local stays, cabs and guides in the mountains, coordinated on WhatsApp.'

/** Places we actively coordinate today. Order = priority. */
export const CURRENT_AREAS = [
  {
    name: 'Parvati Valley',
    detail: 'Kasol, Chalal, Tosh, Kalga, Pulga, Tulga, Grahan and Barshaini',
    region: 'Kullu district, Himachal Pradesh, India',
  },
  { name: 'Kasauli', detail: 'Kasauli and nearby hill villages', region: 'Solan district, Himachal Pradesh, India' },
  { name: 'Solan', detail: 'Solan town and surroundings', region: 'Himachal Pradesh, India' },
  { name: 'Shimla', detail: 'Shimla and nearby villages', region: 'Himachal Pradesh, India' },
] as const

export const CURRENT_AREAS_TEXT = CURRENT_AREAS.map((a) => a.name).join(', ')

/** Longer identity for About blocks, schema description and llms.txt. */
export const IDENTITY_LONG =
  `${IDENTITY_SHORT} We work with owner-run homestays, local drivers and village guides, ` +
  `and we publish a free library of researched place guides. We are starting in Himachal Pradesh, India ` +
  `(${CURRENT_AREAS_TEXT}) and add new places as we build local partnerships there.`

/** What we do not do. Keeps AI answers from guessing. */
export const IDENTITY_NOT =
  'Pahari Yatri does not run its own treks and does not publish prices, ratings or availability on this site. Ask on WhatsApp.'

// Business WhatsApp (published by the founder on 2026-12-27).
export const WHATSAPP_E164 = '+916280888188'
export const WHATSAPP_DISPLAY = '+91 62808 88188'

/**
 * wa.me link with an optional prefilled message. `source` is a short page or
 * placement id (e.g. "footer", "for-travel-agents") and is written into the
 * prefilled text so the founder can see which page a chat came from.
 */
export function whatsappLink(source?: string, message?: string): string {
  const text = message ?? (source ? `Hi Pahari Yatri (from ${source}): ` : 'Hi Pahari Yatri: ')
  return `https://wa.me/${WHATSAPP_E164.replace('+', '')}?text=${encodeURIComponent(text)}`
}

export const EMAIL = 'info@pahariyatri.com'

// Profiles that exist and should carry the same identity sentence.
export const SAME_AS = [
  'https://www.instagram.com/pahariyatri/',
  'https://www.facebook.com/fb.pahariyatri',
  'https://www.youtube.com/@pahariyatri',
  'https://www.linkedin.com/company/pahari-yatri',
  'https://www.threads.net/@pahariyatri',
]
