import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { content } from '#/content'
import { posts } from '#/features/writing/lib/posts'
import { buildRobots } from '#/routes/robots[.]txt'
import { buildLlmsText } from '#/routes/llms[.]txt'
import { seoHead } from './meta'
import {
  aboutPageJsonLd,
  articleJsonLd,
  breadcrumbJsonLd,
  collectionPageJsonLd,
  experiencePageJsonLd,
  homePageJsonLd,
  personJsonLd,
  projectJsonLd,
  webPageJsonLd,
  websiteJsonLd,
} from './jsonld'
import { JsonLd } from '#/components/shared/JsonLd'

describe('SEO output', () => {
  it('keeps a single page canonical and restricts private page indexing', () => {
    const head = seoHead({ path: '/dashboard', noIndex: true })
    expect(head.links).toEqual([
      { rel: 'canonical', href: `${content.seo.url}/dashboard` },
    ])
    expect(
      head.meta.filter((meta) => 'name' in meta && meta.name === 'robots'),
    ).toEqual([{ name: 'robots', content: 'noindex, nofollow' }])
  })

  it('supports noindex, follow on filtered index routes while preserving canonical', () => {
    const head = seoHead({ path: '/projects', robots: 'noindex, follow' })
    expect(head.links).toEqual([
      { rel: 'canonical', href: `${content.seo.url}/projects` },
    ])
    expect(
      head.meta.find((meta) => 'name' in meta && meta.name === 'robots'),
    ).toEqual({ name: 'robots', content: 'noindex, follow' })
  })

  it('connects article identity to its own page, OG image, and shared author', () => {
    const post = {
      slug: 'example',
      title: 'Example',
      description: 'An example.',
      publishedAt: '2026-10-27',
      tags: ['architecture'],
      relatedProjects: ['stayza'],
      readingStats: { words: 600, minutes: 3 },
    }
    const article = articleJsonLd(post)
    expect(article.mainEntityOfPage['@id']).toBe(
      `${content.seo.url}/writing/example`,
    )
    expect(article.author['@id']).toBe(personJsonLd()['@id'])
    expect(article.publisher['@id']).toBe(personJsonLd()['@id'])
    expect(article.isPartOf['@id']).toBe(websiteJsonLd()['@id'])
    expect(article.image.url).toBe(`${content.seo.url}/og/writing/example.png`)
    expect(article.about).toEqual([
      { '@id': `${content.seo.url}/projects/stayza#app` },
    ])
    expect(article.dateModified).toBe(post.publishedAt)
    expect(article.timeRequired).toBe('PT3M')
  })

  it('builds a connected Knowledge Graph on home and about pages', () => {
    const home = homePageJsonLd()
    const types = home['@graph'].map((node) => node['@type'])
    expect(types).toContain('ProfilePage')
    expect(types).toContain('Person')
    expect(types).toContain('WebSite')
    expect(types).toContain('Organization')
    expect(types).toContain('ItemList')

    const person = home['@graph'].find(
      (n) => n['@type'] === 'Person',
    ) as Record<string, unknown>
    expect(person['@id']).toBe(`${content.seo.url}/#person`)
    expect(person.sameAs).toEqual([
      'https://github.com/rehmanoncloud9',
      'https://www.linkedin.com/in/arehman-builds',
      'https://www.stayza.pk/founder',
    ])

    const org = home['@graph'].find(
      (n) => n['@type'] === 'Organization',
    ) as Record<string, unknown>
    expect(org['@id']).toBe('https://www.stayza.pk/#organization')
    expect(org.founder).toEqual({ '@id': `${content.seo.url}/#person` })
    expect(org.sameAs).toContain('https://www.stayza.pk/founder')
    expect(org.sameAs).toContain('https://www.stayza.pk/about')

    const about = aboutPageJsonLd()
    expect(about['@graph'].some((n) => n['@type'] === 'ProfilePage')).toBe(true)

    const exp = experiencePageJsonLd()
    expect(exp['@graph'].some((n) => n['@type'] === 'Organization')).toBe(true)

    const stayzaProject = content.projects.find((p) => p.slug === 'stayza')!
    const stayzaSchema = projectJsonLd(stayzaProject)
    expect(
      stayzaSchema['@graph'].some((n) => n['@type'] === 'Organization'),
    ).toBe(true)
  })

  it('generates valid SoftwareApplication and SoftwareSourceCode graphs for every project', () => {
    for (const project of content.projects) {
      const schema = projectJsonLd(project)
      expect(schema['@context']).toBe('https://schema.org')
      expect(Array.isArray(schema['@graph'])).toBe(true)
      const appNode = schema['@graph'].find(
        (n) =>
          n['@type'] === 'WebApplication' ||
          n['@type'] === 'MobileApplication' ||
          n['@type'] === 'SoftwareApplication',
      )
      expect(appNode).toBeDefined()
      expect((appNode as Record<string, unknown>).author).toEqual({
        '@id': personJsonLd()['@id'],
      })

      const codeNode = schema['@graph'].find(
        (n) => n['@type'] === 'SoftwareSourceCode',
      )
      if (project.links.github) {
        expect(codeNode).toBeDefined()
        expect((codeNode as Record<string, unknown>).codeRepository).toBe(
          project.links.github,
        )
      } else {
        expect(codeNode).toBeUndefined()
      }
    }
  })

  it('builds valid BlogPosting and Collection/WebPage schemas for all content', () => {
    for (const post of posts) {
      const schema = articleJsonLd(post)
      expect(schema['@type']).toBe('BlogPosting')
      expect(schema.headline).toBe(post.title)
    }

    const col = collectionPageJsonLd({
      path: '/projects',
      name: 'Projects',
      description: 'Case studies',
      items: [{ name: 'Stayza', url: '/projects/stayza' }],
    })
    expect(col['@type']).toBe('CollectionPage')

    const contact = webPageJsonLd({
      path: '/contact',
      name: 'Contact',
      description: 'Get in touch',
      type: 'ContactPage',
    })
    expect(contact['@type']).toBe('ContactPage')
  })

  it('does not point the current breadcrumb at the homepage', () => {
    const breadcrumb = breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Article' },
    ])
    expect(breadcrumb.itemListElement[0].item).toBe(`${content.seo.url}/`)
    expect(breadcrumb.itemListElement[1]).not.toHaveProperty('item')
  })

  it('prevents content from closing a JSON-LD script element', () => {
    const markup = renderToStaticMarkup(
      createElement(JsonLd, {
        data: { headline: '</script><script>alert(1)</script>' },
      }),
    )
    expect(markup.match(/<script/g)).toHaveLength(1)
    const encoded = markup
      .replace(/^<script[^>]*>/, '')
      .replace(/<\/script>$/, '')
    expect(JSON.parse(encoded).headline).toBe(
      '</script><script>alert(1)</script>',
    )
  })

  it('configures explicit crawler policies in robots.txt and factual index in llms.txt', () => {
    const robots = buildRobots()
    for (const bot of [
      'Googlebot',
      'Bingbot',
      'OAI-SearchBot',
      'GPTBot',
      'PerplexityBot',
      'Google-Extended',
      '*',
    ]) {
      expect(robots).toContain(`User-agent: ${bot}`)
    }
    expect(robots).toContain('Disallow: /studio')
    expect(robots).toContain('Disallow: /dashboard')
    expect(robots).toContain('Disallow: /_serverFn')
    expect(robots).toContain(`Sitemap: ${content.seo.url}/sitemap.xml`)

    const llms = buildLlmsText()
    expect(llms).toContain('NUST')
    expect(llms).toContain('https://github.com/rehmanoncloud9')
    expect(llms).toContain('https://www.linkedin.com/in/arehman-builds')
  })
})
