'use client'

import { track as vercelTrack } from '@vercel/analytics'
import type { ReactNode } from 'react'
import { track } from '@/lib/analytics'
import { whatsappLink } from '@/lib/identity'

/**
 * Link to a 1:1 WhatsApp chat with Pahari Yatri. Fires
 * `whatsapp_contact_click` (GTM dataLayer + Vercel custom event) so we can see
 * which page a chat came from.
 */
export default function WhatsAppLink({
  source,
  message,
  className,
  children,
}: {
  source: string
  message?: string
  className?: string
  children: ReactNode
}) {
  return (
    <a
      href={whatsappLink(source, message)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => {
        const path = typeof window !== 'undefined' ? window.location.pathname : undefined
        track('whatsapp_contact_click', { source, path })
        try {
          vercelTrack('whatsapp_contact_click', { source })
        } catch {
          // analytics must never break the link
        }
      }}
    >
      {children}
    </a>
  )
}
