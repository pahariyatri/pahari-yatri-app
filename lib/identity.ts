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

/** A place in an area; `href` only where a chapter is published. */
type AreaPlace = { name: string; href?: string }

type Area = {
  name: string
  detail: string
  district: string
  state: string
  country: string
  places: AreaPlace[]
}

/**
 * Areas we actively coordinate today. Order = priority. Schema, page copy and
 * the home page place links all read from here, so entering a new district,
 * state or country is one new entry. Add an area only once we have a real
 * local partner or published chapters there.
 */
export const CURRENT_AREAS: Area[] = [
  {
    name: 'Parvati Valley',
    detail: 'Kasol, Chalal, Tosh, Kalga, Pulga, Tulga, Grahan and Barshaini',
    district: 'Kullu',
    state: 'Himachal Pradesh',
    country: 'India',
    places: [
      { name: 'Kasol', href: '/chapters/kasol-weekend' },
      { name: 'Chalal', href: '/chapters/chalal-first-step-away' },
      { name: 'Tosh', href: '/chapters/tosh-village-above-the-valley' },
      { name: 'Kalga', href: '/chapters/kalga-slow-mountain-life' },
      { name: 'Pulga', href: '/chapters/pulga-forests-and-silence' },
      { name: 'Tulga', href: '/chapters/tulga-the-forgotten-neighbour' },
      { name: 'Grahan', href: '/chapters/grahan-protects-its-traditions' },
      { name: 'Barshaini', href: '/chapters/barshaini-valley-roadhead' },
    ],
  },
  {
    name: 'Kasauli',
    detail: 'Kasauli and nearby hill villages',
    district: 'Solan',
    state: 'Himachal Pradesh',
    country: 'India',
    places: [{ name: 'Kasauli' }],
  },
  {
    name: 'Solan',
    detail: 'Solan town and surroundings',
    district: 'Solan',
    state: 'Himachal Pradesh',
    country: 'India',
    places: [{ name: 'Solan' }],
  },
  {
    name: 'Shimla',
    detail: 'Shimla and nearby villages',
    district: 'Shimla',
    state: 'Himachal Pradesh',
    country: 'India',
    places: [{ name: 'Shimla' }],
  },
]

export const CURRENT_AREAS_TEXT = CURRENT_AREAS.map((a) => a.name).join(', ')

const unique = (values: string[]) => [...new Set(values)]

/** "Himachal Pradesh, India"; grows by itself as areas are added. */
export const CURRENT_STATES_TEXT = unique(CURRENT_AREAS.map((a) => `${a.state}, ${a.country}`)).join('; ')

/** Topics for the Organization schema: areas, their places, then states. */
export const AREA_TOPICS = unique([
  ...CURRENT_AREAS.map((a) => a.name),
  ...CURRENT_AREAS.flatMap((a) => a.places.map((p) => p.name)),
  ...CURRENT_AREAS.map((a) => a.state),
])

/** schema.org areaServed: area inside district inside state inside country. */
export const AREA_SERVED_SCHEMA = CURRENT_AREAS.map((a) => ({
  '@type': 'Place',
  name: a.name,
  containedInPlace: {
    '@type': 'AdministrativeArea',
    name: `${a.district} district`,
    containedInPlace: {
      '@type': 'State',
      name: a.state,
      containedInPlace: { '@type': 'Country', name: a.country },
    },
  },
}))

/** Longer identity for About blocks, schema description and llms.txt. */
export const IDENTITY_LONG =
  `${IDENTITY_SHORT} We work with owner-run homestays, local drivers and village guides, ` +
  `and we publish a free library of researched place guides. We are starting in ${CURRENT_STATES_TEXT} ` +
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
