import type { Metadata } from 'next'
import InfoPage, { breadcrumbSchema, faqSchema, type InfoFaq, type InfoSection } from '@/components/partner/InfoPage'
import { CURRENT_AREAS } from '@/lib/identity'
import siteMetadata from '@/data/siteMetadata'

const PATH = '/list-your-stay'
const TITLE = 'List Your Homestay, Cab or Guide Service'
const DESCRIPTION =
  'Run a homestay, cab or guide service in Parvati Valley, Kasauli, Solan or Shimla? Send us your details on WhatsApp and we will share travel agent queries with you.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { title: `${TITLE} | Pahari Yatri`, description: DESCRIPTION, url: PATH },
}

const answer =
  'If you run a homestay, guesthouse, cottage, cab or guide service where we work, send us your details on WhatsApp. When a travel agent or traveller asks for your area and dates, we share your option with them and coordinate the booking with you.'

const sections: InfoSection[] = [
  {
    heading: 'Who can join',
    list: [
      'Owner-run homestays, guesthouses, cottages and cafe-stays.',
      'Local taxi and tempo traveller owners.',
      'Village guides and trek guides who know their routes.',
    ],
    body: [`Areas today: ${CURRENT_AREAS.map((a) => a.name).join(', ')}. New places are added over time.`],
  },
  {
    heading: 'What to send us',
    list: [
      'Stay: name and village, number of rooms and how many guests each takes, season and off-season rates, what is included (breakfast, dinner), and 5 to 6 recent photos you took yourself.',
      'Cab: vehicle type and seats, routes you run, and rates for common routes.',
      'Guide: routes you guide, group size you take, languages you speak, and your rate per day.',
    ],
  },
  {
    heading: 'What happens next',
    body: [
      'We look at what you sent, check your stay or service online, and call you to confirm details. Then we keep you on our list. When a query comes for your area and dates, we message you to confirm availability before we share anything.',
      'We do not share your phone number with travellers or agents before a booking is confirmed through us.',
      'Later you will be able to manage your listing yourself on our booking portal, app.pahariyatri.com.',
    ],
  },
]

const faqs: InfoFaq[] = [
  {
    question: 'Does it cost anything to be listed?',
    answer: 'Sending us your details is free. If there are any terms for bookings, we will explain them to you before you agree to anything.',
  },
  {
    question: 'How often will you message me?',
    answer: 'Only when there is a real query for your area and dates, or when your details are incomplete.',
  },
  {
    question: 'Can I use my own photos and rates?',
    answer: 'Yes. We only use the photos and rates you send us, and we confirm rates with you for the dates of each query.',
  },
]

const related = [
  { href: '/for-travel-agents', title: 'How we work with travel agents' },
  { href: '/responsible-travel', title: 'The Yatri Code' },
  { href: '/chapters/kalga-slow-mountain-life', title: 'Kalga' },
  { href: '/chapters/pulga-forests-and-silence', title: 'Pulga' },
]

export default function ListYourStayPage() {
  const siteUrl = siteMetadata.siteUrl
  return (
    <InfoPage
      kicker="For local hosts, drivers and guides"
      title="List your stay, cab or guide service"
      answer={answer}
      sections={sections}
      faqs={faqs}
      source="list-your-stay"
      ctaLabel="Send your details on WhatsApp"
      ctaMessage="Namaste Pahari Yatri (from list-your-stay): I want to list my stay / cab / guide service. Name and village: "
      related={related}
      jsonLd={[faqSchema(faqs), breadcrumbSchema(siteUrl, 'List your stay', PATH)]}
    />
  )
}
