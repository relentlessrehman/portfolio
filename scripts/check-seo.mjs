import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { parse } from 'yaml'

const origin = (process.argv[2] ?? 'http://localhost:3100').replace(/\/$/, '')
const seo = JSON.parse(
  await readFile(
    new URL('../src/content/data/seo.json', import.meta.url),
    'utf8',
  ),
)
const projects = JSON.parse(
  await readFile(
    new URL('../src/content/data/projects.json', import.meta.url),
    'utf8',
  ),
)
const directory = new URL('../src/content/writing/', import.meta.url)
const articles = []
for (const filename of await readdir(directory)) {
  if (!filename.endsWith('.mdx')) continue
  const source = await readFile(new URL(filename, directory), 'utf8')
  const frontmatter = parse(
    source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '',
  )
  if (frontmatter.draft) continue
  articles.push({
    path: `/writing/${filename.replace(/\.mdx$/, '')}`,
    ...frontmatter,
  })
}

async function get(path) {
  const response = await fetch(`${origin}${path}`, {
    signal: AbortSignal.timeout(30000),
  })
  return { response, body: await response.text() }
}

function attribute(tag, name) {
  return tag.match(new RegExp(`\\b${name}="([^"]*)"`, 'i'))?.[1]
}

const publicRoutes = [
  '/',
  '/about',
  '/projects',
  '/writing',
  '/experience',
  '/education',
  '/skills',
  '/achievements',
  '/resume',
  '/contact',
  '/timeline',
  '/now',
  '/uses',
  '/changelog',
  '/certifications',
  ...projects.map((p) => `/projects/${p.slug}`),
  ...articles.map((post) => post.path),
]

const seenTitles = new Map()
const seenDescriptions = new Map()

for (const path of publicRoutes) {
  const { response, body } = await get(path)
  assert.equal(response.status, 200, path)

  // Security headers check
  assert.equal(
    response.headers.get('x-content-type-options'),
    'nosniff',
    `${path}: X-Content-Type-Options`,
  )

  const canonicals = [...body.matchAll(/<link\b[^>]*>/g)]
    .map(([tag]) => tag)
    .filter((tag) => attribute(tag, 'rel') === 'canonical')
  assert.equal(canonicals.length, 1, `${path}: exactly one canonical`)
  assert.equal(
    attribute(canonicals[0], 'href'),
    `${seo.url}${path}`,
    `${path}: production canonical`,
  )

  const robots = [...body.matchAll(/<meta\b[^>]*>/g)]
    .map(([tag]) => tag)
    .filter((tag) => attribute(tag, 'name') === 'robots')
  assert.equal(robots.length, 1, `${path}: exactly one robots directive`)
  assert(
    !attribute(robots[0], 'content').includes('noindex'),
    `${path}: public page indexable`,
  )

  const titleMatch = body.match(/<title>([^<]*)<\/title>/i)
  assert(
    titleMatch && titleMatch[1].trim().length > 0,
    `${path}: non-empty title`,
  )
  const title = titleMatch[1].trim()
  assert(
    !seenTitles.has(title),
    `${path}: duplicate title "${title}" (already used on ${seenTitles.get(title)})`,
  )
  seenTitles.set(title, path)

  const descTag = [...body.matchAll(/<meta\b[^>]*>/g)]
    .map(([tag]) => tag)
    .find((tag) => attribute(tag, 'name') === 'description')
  assert(descTag, `${path}: meta description present`)
  const desc = attribute(descTag, 'content')?.trim() ?? ''
  assert(desc.length > 0, `${path}: non-empty description`)
  assert(
    !seenDescriptions.has(desc),
    `${path}: duplicate description (already used on ${seenDescriptions.get(desc)})`,
  )
  seenDescriptions.set(desc, path)

  // Exactly one H1 per page
  const h1Matches = body.match(/<h1[\s>]/g) ?? []
  assert.equal(
    h1Matches.length,
    1,
    `${path}: expected 1 <h1>, got ${h1Matches.length}`,
  )

  // Primary content/sections must not be emitted with SSR opacity:0 (ignore decorative aria-hidden / pointer-events:none hover previews)
  const visibleHtml = body
    .replace(/<[^>]*\baria-hidden="true"[^>]*>/gi, '')
    .replace(/<[^>]*pointer-events:\s*none[^>]*>/gi, '')
  assert(
    !/style="[^"]*opacity:\s*0[;"]/.test(visibleHtml),
    `${path}: SSR HTML must not hide primary content with inline opacity:0`,
  )

  // Every img must have an alt attribute
  for (const [imgTag] of body.matchAll(/<img\b[^>]*>/g)) {
    assert(
      /\balt="[^"]*"/i.test(imgTag),
      `${path}: <img> missing alt attribute: ${imgTag}`,
    )
  }

  // Parseable JSON-LD on every public page
  const structuredData = [
    ...body.matchAll(
      /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
    ),
  ].map((match) => JSON.parse(match[1]))
  assert(structuredData.length >= 1, `${path}: at least one JSON-LD block`)

  const post = articles.find((article) => article.path === path)
  if (post) {
    const article = structuredData.find(
      (data) => data['@type'] === 'BlogPosting',
    )
    assert(article, `${path}: BlogPosting`)
    assert.equal(article.headline, post.title)
    assert.equal(article.datePublished, post.publishedAt)
    assert(
      body.includes('<article'),
      `${path}: server-rendered article element`,
    )
    assert(
      body.replace(/<[^>]*>/g, '').includes('About Abdul Rehman'),
      `${path}: author bio`,
    )
    const articleMarkup =
      body.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1] ?? ''
    assert(
      (articleMarkup.match(/<p[\s>]/g) ?? []).length >= 3,
      `${path}: server-rendered body paragraphs`,
    )
  }
  console.log(
    `PASS ${path}: HTTP 200, unique title/desc, H1, canonical, indexing, JSON-LD, visible SSR`,
  )
}

const { body: sitemap } = await get('/sitemap.xml')
const { body: rss } = await get('/rss.xml')
const { body: llms } = await get('/llms.txt')

for (const project of projects) {
  assert(
    sitemap.includes(`${seo.url}/projects/${project.slug}`),
    `/projects/${project.slug}: sitemap entry`,
  )
}
for (const post of articles) {
  assert(
    sitemap.includes(`${seo.url}${post.path}`),
    `${post.path}: sitemap entry`,
  )
  assert(rss.includes(`${seo.url}${post.path}`), `${post.path}: RSS entry`)
  assert(
    llms.includes(`${seo.url}${post.path}`),
    `${post.path}: llms index entry`,
  )
}
for (const match of sitemap.matchAll(/<lastmod>(.*?)<\/lastmod>/g)) {
  assert(/^\d{4}-\d{2}-\d{2}$/.test(match[1]), 'Sitemap dates must be complete')
}
assert(
  !sitemap.includes('/studio') && !sitemap.includes('/dashboard'),
  'Private routes excluded from sitemap',
)

const { body: robots } = await get('/robots.txt')
assert(
  robots.includes(`Sitemap: ${seo.url}/sitemap.xml`),
  'Sitemap discovery in robots.txt',
)
for (const bot of [
  'Googlebot',
  'Bingbot',
  'OAI-SearchBot',
  'GPTBot',
  'PerplexityBot',
]) {
  assert(robots.includes(`User-agent: ${bot}`), `robots.txt covers ${bot}`)
}

const missingArticle = await get('/writing/seo-check-nonexistent-article')
assert.equal(
  missingArticle.response.status,
  404,
  'Missing article must return HTTP 404',
)
const missingProject = await get('/projects/seo-check-nonexistent-project')
assert.equal(
  missingProject.response.status,
  404,
  'Missing project must return HTTP 404',
)

// Parameterized filter URL should remain canonical to /projects and noindex, follow
const { body: filteredProjects } = await get('/projects?tech=React')
assert(
  /<link[^>]*rel="canonical"[^>]*href="https:\/\/iamabdulrehman\.vercel\.app\/projects"/.test(
    filteredProjects,
  ),
  'Filtered /projects canonicalizes to /projects',
)
assert(
  /name="robots"[^>]*content="noindex, follow"/.test(filteredProjects),
  'Filtered /projects emits noindex, follow',
)

for (const privatePath of ['/dashboard', '/studio']) {
  const { response, body } = await get(privatePath)
  assert(
    /name="robots"[^>]*content="noindex, nofollow"/.test(body),
    `${privatePath} remains noindex, nofollow`,
  )
  assert.equal(
    response.headers.get('x-robots-tag'),
    'noindex, nofollow',
    `${privatePath} X-Robots-Tag header`,
  )
  assert(
    !body.includes(`property="og:url" content="${seo.url}/"`),
    `${privatePath} must not inherit homepage og:url`,
  )
}

console.log(
  `PASS discovery & QA: ${publicRoutes.length} public routes, ${projects.length} projects, ${articles.length} articles, headers, 404s, filtered canonical, and private noindex verified`,
)
