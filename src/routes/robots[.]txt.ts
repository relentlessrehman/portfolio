import { createFileRoute } from '@tanstack/react-router'
import { content } from '#/content'

const PRIVATE_DISALLOW = [
  'Disallow: /studio',
  'Disallow: /dashboard',
  'Disallow: /_serverFn',
]

function crawlerBlock(userAgent: string): Array<string> {
  return [`User-agent: ${userAgent}`, 'Allow: /', ...PRIVATE_DISALLOW, '']
}

/**
 * Crawler access policy:
 * - Preserves public discoverability across traditional search engines and AI
 *   search / training crawlers while keeping private admin/API endpoints out.
 * - Explicitly distinguishes search indexing crawlers (Googlebot, Bingbot,
 *   OAI-SearchBot, PerplexityBot, Applebot) from model-training tokens (GPTBot,
 *   Google-Extended, ClaudeBot) so policy changes remain independent.
 */
export function buildRobots(): string {
  return [
    '# Traditional search engines',
    ...crawlerBlock('Googlebot'),
    ...crawlerBlock('Bingbot'),
    ...crawlerBlock('Applebot'),
    '# AI search & retrieval crawlers',
    ...crawlerBlock('OAI-SearchBot'),
    ...crawlerBlock('ChatGPT-User'),
    ...crawlerBlock('PerplexityBot'),
    '# AI model training / grounding controls (preserving existing permissive policy)',
    ...crawlerBlock('GPTBot'),
    ...crawlerBlock('Google-Extended'),
    ...crawlerBlock('ClaudeBot'),
    '# Default fallback',
    ...crawlerBlock('*'),
    `Sitemap: ${content.seo.url}/sitemap.xml`,
    '',
  ].join('\n')
}

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () =>
        new Response(buildRobots(), {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        }),
    },
  },
})
