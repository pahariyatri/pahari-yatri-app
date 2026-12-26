import type { Metadata } from 'next'
import InfoPage, { breadcrumbSchema, faqSchema, type InfoFaq, type InfoSection } from '@/components/partner/InfoPage'
import { CURRENT_AREAS } from '@/lib/identity'
import siteMetadata from '@/data/siteMetadata'

const PATH = '/for-travel-agents'
const TITLE = 'Local Ground Partner for Travel Agents'
const DESCRIPTION =
  'Send us dates and group size on WhatsApp. We share 2 to 3 local stay, cab and guide options for Parvati Valley, Kasauli, Solan and Shimla.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { title: `${TITLE} | Pahari Yatri`, description: DESCRIPTION, url: PATH },
}

const answer =
  'Pahari Yatri is a local ground partner for travel agents. Send us your client\'s dates, group size and the places they want, and we come back on WhatsApp with 2 to 3 options from owner-run stays, local cabs and village guides. We are starting in Himachal Pradesh and add new places as we build local partnerships.'

const sections: InfoSection[] = [
  {
    heading: 'Where we can help today',
    list: CURRENT_AREAS.map((a) => `${a.name}: ${a.detail}`),
  },
  {
    heading: 'What we arrange',
    list: [
      'Stays: owner-run homestays, guesthouses, cottages and cafe-stays.',
      'Cabs: pickups and transfers, for example Bhuntar or Kasol to Barshaini, the last point a vehicle can reach in the upper Parvati Valley.',
      'Guides: local people for village walks and day routes.',
    ],
  },
  {
    heading: 'How to send a query',
    list: [
      'Message us on WhatsApp.',
      'Share dates, number of people, the places your client wants, budget range, and any walking or luggage limits.',
      'We reply with 2 to 3 options with photos, usually within 24 hours. Nothing is held until the owner confirms the dates and you confirm with us.',
    ],
  },
  {
    heading: 'Know the ground before you promise it',
    body: [
      'Kalga, Pulga and Tulga have no road. Guests walk in from Barshaini: roughly 30 to 45 minutes uphill to Kalga, and a short walk across the river to Pulga. Plan heavy luggage and older guests around this.',
      'In winter the upper valley is quiet and cold, and higher trails above Tosh can close with snow. We confirm conditions with the host for your dates.',
      'Overnight camping at Kheerganga has not been permitted since July 2024. Sell it as a day trek with a night in Barshaini, Pulga or Kalga.',
    ],
  },
  {
    heading: 'How we check the people we work with',
    body: [
      'Today we look at each stay and driver online, talk to the owner by phone, and ask for room details, rates for your dates and recent photos before we share an option with you. If we have not checked something, we say so.',
      'As our booking portal at app.pahariyatri.com grows, we will move this check onto the portal and publish how it works.',
    ],
  },
]

const faqs: InfoFaq[] = [
  {
    question: 'Which places do you cover?',
    answer: `Today: ${CURRENT_AREAS.map((a) => a.name).join(', ')} in Himachal Pradesh. We add new places only after we have local partners there.`,
  },
  {
    question: 'How fast do you reply?',
    answer: 'We aim to reply on WhatsApp the same day and to share options within 24 hours of getting dates and group size.',
  },
  {
    question: 'Do you publish rates on this site?',
    answer: 'No. Rates depend on dates and group size, so we share them on WhatsApp with each option.',
  },
  {
    question: 'Can you handle groups?',
    answer: 'Tell us the group size and dates. We will tell you honestly which stays can take the group, or split it across nearby stays.',
  },
  {
    question: 'Do you run your own treks or tours?',
    answer: 'No. We connect you with local stays, cabs and guides and coordinate them for you.',
  },
]

const related = [
  { href: '/chapters/understanding-parvati-valley', title: 'Understanding Parvati Valley' },
  { href: '/chapters/kasol-weekend', title: 'Kasol' },
  { href: '/chapters/kalga-slow-mountain-life', title: 'Kalga' },
  { href: '/chapters/pulga-forests-and-silence', title: 'Pulga' },
  { href: '/chapters/tosh-village-above-the-valley', title: 'Tosh' },
  { href: '/chapters/barshaini-valley-roadhead', title: 'Barshaini' },
]

export default function ForTravelAgentsPage() {
  const siteUrl = siteMetadata.siteUrl
  const service = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Local ground coordination for travel agents',
    serviceType: 'Local stays, cabs and guides coordination',
    provider: { '@id': `${siteUrl}/#organization` },
    areaServed: CURRENT_AREAS.map((a) => ({ '@type': 'Place', name: `${a.name}, ${a.region}` })),
    audience: { '@type': 'BusinessAudience', audienceType: 'Travel agents and tour planners' },
    url: `${siteUrl}${PATH}`,
    description: answer,
  }
  return (
    <InfoPage
      kicker="For travel agents"
      title="A local ground partner for your mountain trips"
      answer={answer}
      sections={sections}
      faqs={faqs}
      source="for-travel-agents"
      ctaLabel="Send a query on WhatsApp"
      ctaMessage="Hi Pahari Yatri (from for-travel-agents): I am a travel agent. Dates: , pax: , places: "
      related={related}
      jsonLd={[service, faqSchema(faqs), breadcrumbSchema(siteUrl, 'For travel agents', PATH)]}
    />
  )
}
