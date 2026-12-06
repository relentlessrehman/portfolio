import { content } from '#/content'

export interface PageMetaInput {
  /** Page title without the site suffix; omit for the home page */
  title?: string
  description?: string
  /** Route path beginning with "/", used for the canonical URL */
  path: string
  /** Absolute or /public path to a social image */
  image?: string
  imageAlt?: string
  type?: 'website' | 'article' | 'profile'
  /** Set true on private/utility routes to keep them out of indexes */
  noIndex?: boolean
  /** Optional explicit robots directive (e.g. "noindex, follow" for filtered views) */
  robots?: string
  publishedAt?: string
  updatedAt?: string
  tags?: Array<string>
}

export function absoluteUrl(pathOrUrl: string): string {
  if (pathOrUrl.startsWith('http')) return pathOrUrl
  return `${content.seo.url}${pathOrUrl}`
}

function inferImageMimeType(url: string): string | undefined {
  const lower = url.toLowerCase().split('?')[0]
  if (lower.endsWith('.png')) return 'image/png'
  if (lower.endsWith('.webp')) return 'image/webp'
  if (lower.endsWith('.avif')) return 'image/avif'
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg'
  return undefined
}

/**
 * Builds the `head()` payload for a route: title, description, canonical,
 * Open Graph, and Twitter cards - from one declaration.
 */
export function seoHead(input: PageMetaInput) {
  const { seo } = content
  const title = input.title
    ? seo.titleTemplate.replace('%s', input.title)
    : seo.defaultTitle
  const description = input.description ?? seo.defaultDescription
  const canonical = absoluteUrl(input.path)
  const image = absoluteUrl(input.image ?? seo.defaultOgImage)
  const imageAlt = input.imageAlt ?? title
  const imageType = inferImageMimeType(image)
  const robots =
    input.robots ??
    (input.noIndex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1')

  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { name: 'robots', content: robots },
      { name: 'author', content: content.profile.name },
      { property: 'og:type', content: input.type ?? 'website' },
      { property: 'og:site_name', content: seo.siteName },
      { property: 'og:locale', content: seo.locale },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: canonical },
      { property: 'og:image', content: image },
      ...(imageType ? [{ property: 'og:image:type', content: imageType }] : []),
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: imageAlt },
      ...(input.type === 'profile'
        ? [
            { property: 'profile:first_name', content: 'Abdul' },
            { property: 'profile:last_name', content: 'Rehman' },
          ]
        : []),
      ...(input.type === 'article'
        ? [
            { property: 'article:author', content: `${seo.url}/about` },
            ...(input.publishedAt
              ? [
                  {
                    property: 'article:published_time',
                    content: input.publishedAt,
                  },
                ]
              : []),
            ...(input.updatedAt
              ? [
                  {
                    property: 'article:modified_time',
                    content: input.updatedAt,
                  },
                ]
              : []),
            ...(input.tags ?? []).map((tag) => ({
              property: 'article:tag',
              content: tag,
            })),
          ]
        : []),
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: image },
      { name: 'twitter:image:alt', content: imageAlt },
      ...(seo.twitterHandle
        ? [
            { name: 'twitter:site', content: seo.twitterHandle },
            { name: 'twitter:creator', content: seo.twitterHandle },
          ]
        : []),
    ],
    links: [{ rel: 'canonical', href: canonical }],
  }
}
