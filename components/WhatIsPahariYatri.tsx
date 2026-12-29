import Link from '@/components/common/Link'
import WhatsAppLink from '@/components/WhatsAppLink'
import { CURRENT_AREAS, IDENTITY_NOT, IDENTITY_SHORT } from '@/lib/identity'

/**
 * Plain-text "what is Pahari Yatri" answer block. Server-rendered so search
 * engines and AI assistants read the same identity sentence on every page
 * that carries it. Keep the wording in lib/identity.ts, not here.
 *
 * Layout follows the home page's own section pattern (eyebrow, serif heading,
 * muted body) so it reads as part of the site, not a pasted box. The full
 * variant links each place we work in to its researched chapter: internal
 * links that tie the brand to the place names people actually search.
 */

/** Places we coordinate; href only where a chapter is published. */
const PLACE_GUIDES: { name: string; href?: string }[] = [
  { name: 'Kasol', href: '/chapters/kasol-weekend' },
  { name: 'Chalal', href: '/chapters/chalal-first-step-away' },
  { name: 'Tosh', href: '/chapters/tosh-village-above-the-valley' },
  { name: 'Kalga', href: '/chapters/kalga-slow-mountain-life' },
  { name: 'Pulga', href: '/chapters/pulga-forests-and-silence' },
  { name: 'Tulga', href: '/chapters/tulga-the-forgotten-neighbour' },
  { name: 'Grahan', href: '/chapters/grahan-protects-its-traditions' },
  { name: 'Barshaini', href: '/chapters/barshaini-valley-roadhead' },
  { name: 'Kasauli' },
  { name: 'Solan' },
  { name: 'Shimla' },
]

const AUDIENCES: { title: string; body: string; href?: string; cta?: string }[] = [
  {
    title: 'Travellers',
    body: 'Share your dates and group size. We connect you with an owner-run stay, a local driver or a village guide, and you speak to them directly.',
  },
  {
    title: 'Travel agents',
    body: 'Verified local ground partners in Parvati Valley and Kasauli for your guests, coordinated on WhatsApp.',
    href: '/for-travel-agents',
    cta: 'For travel agents',
  },
  {
    title: 'Local hosts',
    body: 'Run a homestay, cab or guiding service in these places? Get listed after a simple verification.',
    href: '/list-your-stay',
    cta: 'List your stay',
  },
]

const linkCls = 'mt-4 text-sm font-semibold text-primary underline underline-offset-4 hover:opacity-80'

export default function WhatIsPahariYatri({
  source,
  compact = false,
  className = '',
}: {
  /** Placement id written into the WhatsApp prefill, e.g. "about", "chapter-kalga". */
  source: string
  compact?: boolean
  className?: string
}) {
  const headingId = `what-is-py-${source}`

  if (compact) {
    return (
      <section aria-labelledby={headingId} className={`rounded-2xl border border-border bg-background p-6 sm:p-8 ${className}`}>
        <span className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-primary">About us</span>
        <h2 id={headingId} className="mb-3 font-brandSerif text-2xl font-bold text-foreground sm:text-3xl">
          What is Pahari Yatri?
        </h2>
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">{IDENTITY_SHORT}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium">
          <WhatsAppLink
            source={source}
            className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-primary-foreground transition-opacity hover:opacity-90"
          >
            Ask us on WhatsApp
          </WhatsAppLink>
          <Link href="/about" className="underline underline-offset-4 hover:text-primary">
            How it works
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section aria-labelledby={headingId} className={className}>
      <div className="text-center">
        <span className="mb-4 block text-sm font-bold uppercase tracking-[0.2em] text-primary">About Pahari Yatri</span>
        <h2 id={headingId} className="mb-6 font-brandSerif text-4xl font-bold text-foreground md:text-5xl">
          What is Pahari Yatri?
        </h2>
        <p className="mx-auto max-w-3xl text-lg leading-relaxed text-foreground/90 md:text-xl">{IDENTITY_SHORT}</p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {AUDIENCES.map((a) => (
          <div key={a.title} className="flex flex-col rounded-2xl border border-border bg-background p-6">
            <h3 className="font-brandSerif text-xl font-bold text-foreground">{a.title}</h3>
            <p className="mt-2 flex-1 text-base leading-relaxed text-muted-foreground">{a.body}</p>
            {a.href && a.cta ? (
              <Link href={a.href} className={linkCls}>
                {a.cta}
              </Link>
            ) : (
              <WhatsAppLink source={source} className={linkCls}>
                Ask on WhatsApp
              </WhatsAppLink>
            )}
          </div>
        ))}
      </div>

      <div className="mt-10 text-center">
        <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">Where we work today</h3>
        <ul className="mt-4 flex flex-wrap justify-center gap-2" aria-label="Places we coordinate">
          {PLACE_GUIDES.map((p) => (
            <li key={p.name}>
              {p.href ? (
                <Link
                  href={p.href}
                  className="inline-flex min-h-10 items-center rounded-full border border-border px-4 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  {p.name}
                </Link>
              ) : (
                <span className="inline-flex min-h-10 items-center rounded-full border border-dashed border-border px-4 text-sm text-muted-foreground">
                  {p.name}
                </span>
              )}
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">
          {CURRENT_AREAS[0].name} ({CURRENT_AREAS[0].region.split(',')[0]}) and the {CURRENT_AREAS.slice(1).map((a) => a.name).join(', ')} hills, Himachal Pradesh, India
        </p>
      </div>

      <div className="mt-10 flex flex-col items-center gap-4 text-center">
        <WhatsAppLink
          source={source}
          className="inline-flex min-h-12 items-center rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Ask us on WhatsApp
        </WhatsAppLink>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          This site is also a free library of researched place guides: each chapter says what is documented, what is
          local belief, and what we have not researched yet. {IDENTITY_NOT}
        </p>
      </div>
    </section>
  )
}
