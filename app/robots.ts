import siteMetadata from '@/data/siteMetadata'
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/api/og/*'],
        disallow: ['/keystatic/', '/api/keystatic/'],
      },
      // Allow major AI crawlers for AEO (Answer Engine Optimisation)
      { userAgent: 'OAI-SearchBot', allow: '/' },       // ChatGPT
      { userAgent: 'PerplexityBot', allow: '/' },        // Perplexity
      { userAgent: 'ChatGPT-User', allow: '/' },         // ChatGPT, user-requested fetch
      { userAgent: 'Perplexity-User', allow: '/' },
      { userAgent: 'anthropic-ai', allow: '/' },         // Claude
      { userAgent: 'ClaudeBot', allow: '/' },
      { userAgent: 'Claude-SearchBot', allow: '/' },
      { userAgent: 'Claude-User', allow: '/' },
      // The real Gemini / AI Overviews control token is Google-Extended
      // ("Googlebot-Extended" was never a valid token and matched nothing).
      { userAgent: 'Google-Extended', allow: '/' },
      { userAgent: 'Applebot-Extended', allow: '/' },    // Apple Intelligence
      { userAgent: 'DuckAssistant', allow: '/' },        // DuckDuckGo AI
      { userAgent: 'Diffbot', allow: '/' },
      { userAgent: 'YouBot', allow: '/' },               // You.com
    ],
    sitemap: `${siteMetadata.siteUrl}/sitemap.xml`,
    host: siteMetadata.siteUrl,
  }
}
