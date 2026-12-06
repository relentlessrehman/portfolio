import { content } from '#/content'

/**
 * JSON-LD builders implementing a unified Schema.org Knowledge Graph.
 * Stable `@id` URIs link Person, Organization (Stayza), WebSite, ProfilePage,
 * SoftwareApplication / SoftwareSourceCode, BlogPosting, and BreadcrumbList.
 */

function ids() {
  const base = content.seo.url
  return {
    base,
    person: `${base}/#person`,
    website: `${base}/#website`,
    stayza: 'https://www.stayza.pk/#organization',
  }
}

function stayzaOrganizationEntity() {
  const { person, stayza } = ids()
  const stayzaProject = content.projects.find((p) => p.slug === 'stayza')
  return {
    '@type': 'Organization',
    '@id': stayza,
    name: 'Stayza',
    url: 'https://www.stayza.pk',
    ...(stayzaProject ? { description: stayzaProject.summary } : {}),
    founder: { '@id': person },
  }
}

function personEntity() {
  const { profile, socials, seo, education, achievements } = content
  const { person, stayza } = ids()
  const university = education.find((entry) => entry.id === 'nust-bscs')
  const coreTech = [
    'TypeScript',
    'React',
    'TanStack Start',
    'Next.js',
    'Python',
    'C++',
    'PostgreSQL',
    'PostGIS',
    'Supabase',
    'React Native',
    'Kotlin',
    'SQLite',
  ]
  const verifiedAwards = achievements
    .filter((a) => ['stem-uaf', 'pieas-nstc'].includes(a.id))
    .map((a) => a.title)

  return {
    '@type': 'Person',
    '@id': person,
    name: profile.name,
    givenName: 'Abdul',
    familyName: 'Rehman',
    jobTitle: profile.role,
    description: profile.shortBio,
    email: `mailto:${profile.email}`,
    url: seo.url,
    mainEntityOfPage: `${seo.url}/about`,
    homeLocation: {
      '@type': 'Place',
      name: profile.location,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Islamabad',
        addressCountry: 'PK',
      },
    },
    knowsLanguage: profile.spokenLanguages.map((lang) => lang.name),
    knowsAbout: [...new Set([...profile.interests, ...coreTech])],
    ...(profile.portrait
      ? {
          image: {
            '@type': 'ImageObject',
            url: `${seo.url}${profile.portrait.src}`,
            ...(profile.portrait.width
              ? { width: profile.portrait.width }
              : {}),
            ...(profile.portrait.height
              ? { height: profile.portrait.height }
              : {}),
            caption: profile.portrait.alt,
          },
        }
      : {}),
    ...(university
      ? {
          alumniOf: {
            '@type': 'CollegeOrUniversity',
            name: university.institution,
            ...(university.school
              ? {
                  department: {
                    '@type': 'Organization',
                    name: university.school,
                  },
                }
              : {}),
          },
        }
      : {}),
    worksFor: { '@id': stayza },
    affiliation: { '@id': stayza },
    ...(verifiedAwards.length > 0 ? { award: verifiedAwards } : {}),
    sameAs: socials
      .filter((link) => link.platform !== 'email')
      .map((link) => link.url),
  }
}

export function personJsonLd() {
  return {
    '@context': 'https://schema.org',
    ...personEntity(),
  }
}

function websiteEntity() {
  const { seo } = content
  const { person, website } = ids()
  return {
    '@type': 'WebSite',
    '@id': website,
    url: seo.url,
    name: seo.siteName,
    description: seo.defaultDescription,
    inLanguage: 'en',
    author: { '@id': person },
    publisher: { '@id': person },
  }
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    ...websiteEntity(),
  }
}

export function featuredWorkJsonLd() {
  const { seo } = content
  const heroes = content.projects.filter((project) => project.film === 'hero')
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Featured work',
    itemListElement: heroes.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${seo.url}/projects/${project.slug}`,
      name: project.name,
    })),
  }
}

/** Unified graph for the homepage (`ProfilePage` + `Person` + `WebSite` + `Organization` + `ItemList`). */
export function homePageJsonLd() {
  const { seo } = content
  const { person, website } = ids()
  const heroes = content.projects.filter((project) => project.film === 'hero')

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${seo.url}/#profilepage`,
        url: `${seo.url}/`,
        name: seo.defaultTitle,
        description: seo.defaultDescription,
        inLanguage: 'en',
        isPartOf: { '@id': website },
        mainEntity: { '@id': person },
        about: { '@id': person },
      },
      personEntity(),
      websiteEntity(),
      stayzaOrganizationEntity(),
      {
        '@type': 'ItemList',
        '@id': `${seo.url}/#featured-work`,
        name: 'Selected engineering work by Abdul Rehman',
        itemListElement: heroes.map((project, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: `${seo.url}/projects/${project.slug}`,
          name: project.name,
          description: project.summary,
        })),
      },
    ],
  }
}

/** Graph for `/about` establishing `ProfilePage` -> `Person` -> `Organization`. */
export function aboutPageJsonLd() {
  const { seo, profile } = content
  const { person, website } = ids()
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${seo.url}/about#webpage`,
        url: `${seo.url}/about`,
        name: `About ${profile.name}`,
        description: profile.shortBio,
        inLanguage: 'en',
        isPartOf: { '@id': website },
        mainEntity: { '@id': person },
      },
      personEntity(),
      stayzaOrganizationEntity(),
    ],
  }
}

function resolveSoftwareType(project: {
  slug: string
  categories: Array<string>
  links: { live?: string; github?: string }
}): 'WebApplication' | 'MobileApplication' | 'SoftwareApplication' {
  if (
    project.slug === 'campusflow' ||
    project.categories.includes('mobile-app')
  ) {
    return 'MobileApplication'
  }
  if (project.categories.includes('web-app') && project.links.live) {
    return 'WebApplication'
  }
  return 'SoftwareApplication'
}

function resolveApplicationCategory(categories: Array<string>): string {
  if (categories.includes('fintech')) return 'FinanceApplication'
  if (categories.includes('security')) return 'SecurityApplication'
  if (categories.includes('search')) return 'UtilitiesApplication'
  if (categories.includes('tooling')) return 'DeveloperApplication'
  if (categories.includes('mobile-app')) return 'EducationalApplication'
  return 'WebApplication'
}

/**
 * Connected graph for a project case study (`WebPage` + `SoftwareApplication` /
 * `WebApplication` / `MobileApplication`, plus `SoftwareSourceCode` when a
 * public repository exists).
 */
export function projectJsonLd(project: {
  slug: string
  name: string
  summary: string
  publishedAt?: string
  updatedAt?: string
  version?: string
  techStack: Array<string>
  categories: Array<string>
  cover?: { src: string }
  links: { live?: string; github?: string }
  seo?: { keywords?: Array<string> }
}) {
  const { seo } = content
  const { person, website } = ids()
  const pageUrl = `${seo.url}/projects/${project.slug}`
  const appId = `${pageUrl}#app`
  const appType = resolveSoftwareType(project)
  const imageUrl = new URL(
    project.cover?.src ?? `/og/projects/${project.slug}.png`,
    seo.url,
  ).href
  const keywords = [
    ...(project.seo?.keywords ?? []),
    ...project.techStack,
    ...project.categories,
  ].join(', ')

  const operatingSystem =
    project.slug === 'campusflow'
      ? 'Android'
      : project.slug === 'snaptype'
        ? 'Windows'
        : project.slug === 'limittrack'
          ? 'Windows, macOS, Linux'
          : appType === 'WebApplication'
            ? 'Web'
            : undefined

  const appNode: Record<string, unknown> = {
    '@type': appType,
    '@id': appId,
    name: project.name,
    description: project.summary,
    url: project.links.live ?? pageUrl,
    mainEntityOfPage: pageUrl,
    image: imageUrl,
    applicationCategory: resolveApplicationCategory(project.categories),
    ...(operatingSystem ? { operatingSystem } : {}),
    ...(project.version ? { softwareVersion: project.version } : {}),
    ...(project.publishedAt ? { datePublished: project.publishedAt } : {}),
    ...(project.updatedAt ? { dateModified: project.updatedAt } : {}),
    author: { '@id': person },
    creator: { '@id': person },
    keywords,
  }

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: `${project.name} — Engineering Case Study`,
      description: project.summary,
      inLanguage: 'en',
      isPartOf: { '@id': website },
      mainEntity: { '@id': appId },
      author: { '@id': person },
    },
    appNode,
  ]

  if (project.links.github) {
    graph.push({
      '@type': 'SoftwareSourceCode',
      '@id': `${pageUrl}#sourcecode`,
      name: project.name,
      description: project.summary,
      url: pageUrl,
      codeRepository: project.links.github,
      programmingLanguage: project.techStack,
      targetProduct: { '@id': appId },
      author: { '@id': person },
      ...(project.publishedAt ? { datePublished: project.publishedAt } : {}),
      ...(project.updatedAt ? { dateModified: project.updatedAt } : {}),
      keywords,
    })
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  }
}

/** BlogPosting for a writing post */
export function articleJsonLd(post: {
  slug: string
  title: string
  description: string
  publishedAt: string
  updatedAt?: string
  tags: Array<string>
  relatedProjects?: Array<string>
  readingStats?: { words: number; minutes: number }
}) {
  const { profile, seo } = content
  const { person, website } = ids()
  const postImage = new URL(`/og/writing/${post.slug}.png`, seo.url).href

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${seo.url}/writing/${post.slug}#article`,
    headline: post.title,
    description: post.description,
    url: `${seo.url}/writing/${post.slug}`,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    keywords: post.tags.join(', '),
    inLanguage: 'en',
    image: {
      '@type': 'ImageObject',
      url: postImage,
      width: 1200,
      height: 630,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${seo.url}/writing/${post.slug}`,
    },
    isPartOf: { '@id': website },
    ...(post.readingStats
      ? {
          wordCount: post.readingStats.words,
          timeRequired: `PT${post.readingStats.minutes}M`,
        }
      : {}),
    ...(post.relatedProjects && post.relatedProjects.length > 0
      ? {
          about: post.relatedProjects.map((slug) => ({
            '@id': `${seo.url}/projects/${slug}#app`,
          })),
        }
      : {}),
    author: {
      '@type': 'Person',
      '@id': person,
      name: profile.name,
      url: `${seo.url}/about`,
    },
    publisher: { '@id': person },
  }
}

export function collectionPageJsonLd(input: {
  path: string
  name: string
  description: string
  items: Array<{ name: string; url: string; description?: string }>
}) {
  const { seo } = content
  const { person, website } = ids()
  const pageUrl = `${seo.url}${input.path}`
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: input.name,
    description: input.description,
    inLanguage: 'en',
    isPartOf: { '@id': website },
    author: { '@id': person },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: input.items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        url: item.url.startsWith('http') ? item.url : `${seo.url}${item.url}`,
        ...(item.description ? { description: item.description } : {}),
      })),
    },
  }
}

export function webPageJsonLd(input: {
  path: string
  name: string
  description: string
  type?: 'WebPage' | 'ContactPage'
}) {
  const { seo } = content
  const { person, website } = ids()
  const pageUrl = `${seo.url}${input.path}`
  return {
    '@context': 'https://schema.org',
    '@type': input.type ?? 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: input.name,
    description: input.description,
    inLanguage: 'en',
    isPartOf: { '@id': website },
    about: { '@id': person },
    author: { '@id': person },
  }
}

export function breadcrumbJsonLd(
  items: Array<{ name: string; path?: string }>,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      ...(item.path !== undefined
        ? { item: `${content.seo.url}${item.path}` }
        : {}),
    })),
  }
}
