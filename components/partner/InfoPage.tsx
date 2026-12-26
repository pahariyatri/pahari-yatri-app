import PageIntro from '@/components/common/PageIntro'
import Link from '@/components/common/Link'
import WhatsAppLink from '@/components/WhatsAppLink'
import { WHATSAPP_DISPLAY } from '@/lib/identity'

export type InfoSection = { heading: string; body?: string[]; list?: string[] }
export type InfoFaq = { question: string; answer: string }

/**
 * Server-rendered page shell for plain, answer-first info pages
 * (/for-travel-agents, /list-your-stay). All copy is visible HTML so search
 * engines and AI assistants can read and quote it; FAQ is mirrored in JSON-LD.
 */
export default function InfoPage({
  kicker,
  title,
  answer,
  sections,
  faqs,
  source,
  ctaLabel,
  ctaMessage,
  related,
  jsonLd,
}: {
  kicker: string
  title: string
  answer: string
  sections: InfoSection[]
  faqs: InfoFaq[]
  source: string
  ctaLabel: string
  ctaMessage: string
  related: { href: string; title: string }[]
  jsonLd: object[]
}) {
  return (
    <div className="pb-24">
      {jsonLd.map((j, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(j) }} />
      ))}
      <PageIntro kicker={kicker} title={title} subtitle={answer} />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 xl:px-0 space-y-12">
        <div className="flex flex-wrap items-center gap-4">
          <WhatsAppLink
            source={source}
            message={ctaMessage}
            className="inline-flex items-center rounded-full bg-primary px-6 py-3 text-base font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
          >
            {ctaLabel}
          </WhatsAppLink>
          <span className="text-sm text-muted-foreground">WhatsApp {WHATSAPP_DISPLAY}</span>
        </div>

        {sections.map((s) => (
          <section key={s.heading} className="space-y-4">
            <h2 className="font-brandSerif text-2xl sm:text-3xl">{s.heading}</h2>
            {s.body?.map((p, i) => (
              <p key={i} className="text-base sm:text-lg leading-relaxed text-foreground/85">
                {p}
              </p>
            ))}
            {s.list && (
              <ul className="list-disc pl-6 space-y-2 text-base sm:text-lg leading-relaxed text-foreground/85">
                {s.list.map((li) => (
                  <li key={li}>{li}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <section className="space-y-6" aria-labelledby={`${source}-faq`}>
          <h2 id={`${source}-faq`} className="font-brandSerif text-2xl sm:text-3xl">
            Questions
          </h2>
          {faqs.map((f) => (
            <div key={f.question}>
              <h3 className="font-semibold text-lg">{f.question}</h3>
              <p className="mt-1 text-base leading-relaxed text-muted-foreground">{f.answer}</p>
            </div>
          ))}
        </section>

        <nav aria-label="Related reading" className="border-t border-border/30 pt-8">
          <h2 className="text-xs uppercase font-bold tracking-[0.2em] text-primary/80 mb-4">Read before you plan</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-base">
            {related.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="underline underline-offset-4 hover:text-primary">
                  {r.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  )
}

export function faqSchema(faqs: InfoFaq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  }
}

export function breadcrumbSchema(siteUrl: string, name: string, path: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name, item: `${siteUrl}${path}` },
    ],
  }
}
