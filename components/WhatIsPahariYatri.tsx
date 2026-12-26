import Link from '@/components/common/Link'
import WhatsAppLink from '@/components/WhatsAppLink'
import { CURRENT_AREAS, IDENTITY_NOT, IDENTITY_SHORT } from '@/lib/identity'

/**
 * Plain-text "what is Pahari Yatri" answer block. Server-rendered so search
 * engines and AI assistants read the same identity sentence on every page
 * that carries it. Keep the wording in lib/identity.ts, not here.
 */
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
  return (
    <section
      aria-labelledby={`what-is-py-${source}`}
      className={`rounded-2xl border border-border/40 bg-muted/10 p-6 sm:p-8 ${className}`}
    >
      <h2 id={`what-is-py-${source}`} className="font-brandSerif text-2xl sm:text-3xl mb-4">
        What is Pahari Yatri?
      </h2>
      <p className="text-base sm:text-lg leading-relaxed text-foreground/90">{IDENTITY_SHORT}</p>
      {!compact && (
        <>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            We work with owner-run homestays, local drivers and village guides. Where we coordinate today:
          </p>
          <ul className="mt-3 space-y-1.5 text-base text-muted-foreground">
            {CURRENT_AREAS.map((a) => (
              <li key={a.name}>
                <strong className="text-foreground/90">{a.name}</strong>: {a.detail}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            This site is also a free library of researched place guides. Each chapter says what is documented, what is
            local belief, and what we have not researched yet. {IDENTITY_NOT}
          </p>
        </>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium">
        <WhatsAppLink source={source} className="inline-flex items-center rounded-full bg-primary px-5 py-2.5 text-primary-foreground hover:opacity-90 transition-opacity">
          Ask us on WhatsApp
        </WhatsAppLink>
        <Link href="/for-travel-agents" className="underline underline-offset-4 hover:text-primary">
          For travel agents
        </Link>
        <Link href="/list-your-stay" className="underline underline-offset-4 hover:text-primary">
          List your stay
        </Link>
      </div>
    </section>
  )
}
