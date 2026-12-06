#!/usr/bin/env node
/**
 * Generates PWA app icons and Cantilever AR Open Graph images (1200x630)
 * from assets-src/01-svg/ar-favicon.svg, profile.json, projects.json,
 * and published MDX articles in src/content/writing/.
 *
 * Usage:
 *   npm run brand:assets
 */
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import satori from 'satori'
import { Resvg } from '@resvg/resvg-js'
import { parse } from 'yaml'
import profile from '../src/content/data/profile.json' with { type: 'json' }
import projects from '../src/content/data/projects.json' with { type: 'json' }

const BRAND = {
  bgPrimary: '#08090D',
  bgSurface: '#101525',
  inkLight: '#E9EAF0',
  inkMuted: '#9AA0B4',
  inkSubtle: '#6F768C',
  accent: '#F18A50',
  hairline: 'rgba(233, 234, 240, 0.11)',
  surfaceBorder: 'rgba(233, 234, 240, 0.16)',
}

const fonts = [
  {
    name: 'Geist',
    data: await readFile(path.resolve('assets-src/fonts/geist-600.ttf')),
    weight: 600,
    style: 'normal',
  },
  {
    name: 'Geist Mono',
    data: await readFile(path.resolve('assets-src/fonts/geist-mono-500.ttf')),
    weight: 500,
    style: 'normal',
  },
]

const el = (type, style, children) => ({
  type,
  props: { style, children },
})

const box = (style = {}, children = undefined) =>
  el('div', { display: 'flex', ...style }, children)

/** Cantilever AR geometric monogram as pure vector paths for Satori. */
function arMonogram(size, ink = BRAND.inkLight) {
  return {
    type: 'svg',
    props: {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: '0 0 100 100',
      width: size,
      height: size,
      fill: 'none',
      children: [
        {
          type: 'path',
          props: {
            d: 'M 8 86 L 45 14 L 55 14 L 55 86 L 45 86 L 45 35.88 L 19.24 86 Z',
            fill: ink,
          },
        },
        {
          type: 'path',
          props: {
            d: 'M 55 14 L 70 14 A 19 19 0 0 1 70 52 L 55 52 Z M 55 24 L 55 42 L 70 42 A 9 9 0 0 0 70 24 Z',
            fill: ink,
            fillRule: 'evenodd',
          },
        },
        {
          type: 'path',
          props: {
            d: 'M 60.23 48 L 71.47 48 L 91 86 L 79.76 86 Z',
            fill: ink,
          },
        },
        {
          type: 'path',
          props: {
            d: 'M 31.95 57 L 41 57 L 41 66 L 27.32 66 Z',
            fill: BRAND.accent,
          },
        },
      ],
    },
  }
}

async function renderPng(element, width = 1200, height = 630) {
  const svg = await satori(element, { width, height, fonts })
  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: width } })
  return resvg.render().asPng()
}

function ogShell({ eyebrow, headerRight, body, footerLeft, footerRight }) {
  return box(
    {
      width: 1200,
      height: 630,
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '52px 72px 48px',
      backgroundColor: BRAND.bgPrimary,
      backgroundImage: `radial-gradient(ellipse at 92% 12%, ${BRAND.bgSurface} 0%, ${BRAND.bgPrimary} 62%)`,
      color: BRAND.inkLight,
      fontFamily: 'Geist',
      borderBottom: `6px solid ${BRAND.accent}`,
    },
    [
      box(
        {
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
        },
        [
          box({ alignItems: 'center', gap: 16 }, [
            arMonogram(34),
            box(
              {
                fontFamily: 'Geist Mono',
                fontSize: 18,
                letterSpacing: 2.2,
                color: BRAND.inkMuted,
                textTransform: 'uppercase',
              },
              eyebrow,
            ),
          ]),
          headerRight
            ? box(
                {
                  fontFamily: 'Geist Mono',
                  fontSize: 16,
                  letterSpacing: 1.8,
                  color: BRAND.accent,
                  backgroundColor: BRAND.bgSurface,
                  border: `1px solid ${BRAND.surfaceBorder}`,
                  borderRadius: 999,
                  padding: '8px 18px',
                  textTransform: 'uppercase',
                },
                headerRight,
              )
            : box({}),
        ],
      ),

      body,

      box(
        {
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          borderTop: `1px solid ${BRAND.hairline}`,
          paddingTop: 22,
        },
        [
          box(
            {
              fontFamily: 'Geist Mono',
              fontSize: 17,
              letterSpacing: 1.4,
              color: BRAND.inkSubtle,
            },
            footerLeft,
          ),
          box(
            {
              fontFamily: 'Geist Mono',
              fontSize: 17,
              letterSpacing: 1.4,
              color: BRAND.inkMuted,
            },
            footerRight,
          ),
        ],
      ),
    ],
  )
}

function defaultOgElement() {
  return ogShell({
    eyebrow: 'ABDUL REHMAN · CANTILEVER AR',
    headerRight: 'ISLAMABAD · PAKISTAN',
    body: box(
      {
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
      },
      [
        box({ flexDirection: 'column', maxWidth: 740 }, [
          box(
            {
              fontFamily: 'Geist Mono',
              fontSize: 20,
              letterSpacing: 2,
              color: BRAND.accent,
              textTransform: 'uppercase',
            },
            'FOUNDER OF STAYZA · NUST SEECS',
          ),
          box(
            {
              marginTop: 18,
              fontFamily: 'Geist',
              fontSize: 108,
              letterSpacing: -4.5,
              lineHeight: 0.96,
              color: BRAND.inkLight,
            },
            profile.name,
          ),
          box(
            {
              marginTop: 22,
              fontFamily: 'Geist',
              fontSize: 28,
              lineHeight: 1.35,
              color: BRAND.inkMuted,
              maxWidth: 680,
            },
            'Full-Stack & Systems Engineer building web platforms, offline C++ search engines, and local-first tools.',
          ),
        ]),
        box(
          {
            width: 240,
            height: 240,
            borderRadius: 28,
            backgroundColor: BRAND.bgSurface,
            border: `1px solid ${BRAND.surfaceBorder}`,
            alignItems: 'center',
            justifyContent: 'center',
          },
          arMonogram(148),
        ),
      ],
    ),
    footerLeft: 'IAMABDULREHMAN.VERCEL.APP',
    footerRight: 'PORTFOLIO · CASE STUDIES · WRITING',
  })
}

function projectOgElement(project) {
  const titleSize =
    project.name.length > 24 ? 64 : project.name.length > 16 ? 78 : 92
  const tags = (project.techStack ?? []).slice(0, 4)
  const year = project.timeline?.start?.slice(0, 4)
  const category = project.categories?.[0]?.replace(/-/g, ' ')
  const headerBadge = [year, category].filter(Boolean).join(' · ') || 'CASE STUDY'

  return ogShell({
    eyebrow: 'ABDUL REHMAN / CASE STUDY',
    headerRight: headerBadge,
    body: box({ flexDirection: 'column', width: '100%' }, [
      box(
        {
          fontFamily: 'Geist',
          fontSize: titleSize,
          letterSpacing: -3,
          lineHeight: 1.02,
          color: BRAND.inkLight,
          maxWidth: 1020,
        },
        project.name,
      ),
      box(
        {
          marginTop: 18,
          fontFamily: 'Geist',
          fontSize: 32,
          lineHeight: 1.32,
          color: BRAND.inkMuted,
          maxWidth: 960,
        },
        project.tagline,
      ),
      tags.length > 0
        ? box({ marginTop: 34, gap: 12, flexWrap: 'wrap' }, [
            ...tags.map((item) =>
              box(
                {
                  fontFamily: 'Geist Mono',
                  fontSize: 18,
                  color: BRAND.inkLight,
                  backgroundColor: BRAND.bgSurface,
                  border: `1px solid ${BRAND.surfaceBorder}`,
                  borderRadius: 10,
                  padding: '10px 18px',
                },
                item,
              ),
            ),
          ])
        : box({}),
    ]),
    footerLeft: `IAMABDULREHMAN.VERCEL.APP/PROJECTS/${project.slug.toUpperCase()}`,
    footerRight: project.role ?? 'ENGINEERING',
  })
}

function snaptypeOgElement() {
  return ogShell({
    eyebrow: 'ABDUL REHMAN / OPEN-SOURCE SOFTWARE',
    headerRight: 'WINDOWS · PYTHON',
    body: box({ flexDirection: 'column', width: '100%' }, [
      box(
        {
          fontFamily: 'Geist',
          fontSize: 96,
          letterSpacing: -4,
          lineHeight: 1,
          color: BRAND.inkLight,
        },
        'SnapType',
      ),
      box(
        {
          marginTop: 10,
          fontFamily: 'Geist',
          fontSize: 34,
          color: BRAND.inkMuted,
        },
        'Free, open-source text expander for Windows',
      ),
      box({ alignItems: 'center', fontSize: 44, marginTop: 34 }, [
        box(
          {
            backgroundColor: BRAND.bgSurface,
            border: `1px solid ${BRAND.surfaceBorder}`,
            borderRadius: 12,
            padding: '14px 26px',
            color: BRAND.inkLight,
            fontFamily: 'Geist Mono',
          },
          'omw',
        ),
        box(
          { color: BRAND.accent, padding: '0 26px', fontFamily: 'Geist Mono' },
          '>>',
        ),
        box({ color: BRAND.inkLight, fontFamily: 'Geist' }, 'on my way'),
      ]),
    ]),
    footerLeft: 'LOCAL SNIPPETS · PER-APP RULES · INSTANT UNDO',
    footerRight: 'IAMABDULREHMAN.VERCEL.APP/PROJECTS/SNAPTYPE',
  })
}

function writingOgElement(post) {
  const titleSize =
    post.title.length > 62 ? 52 : post.title.length > 44 ? 62 : 70
  const tags = (post.tags ?? []).slice(0, 4)

  return ogShell({
    eyebrow: 'ABDUL REHMAN / ENGINEERING NOTES',
    headerRight: post.publishedAt,
    body: box({ flexDirection: 'column', width: '100%' }, [
      box(
        {
          fontFamily: 'Geist',
          fontSize: titleSize,
          letterSpacing: -2.4,
          lineHeight: 1.08,
          color: BRAND.inkLight,
          maxWidth: 1040,
        },
        post.title,
      ),
      box(
        {
          marginTop: 20,
          fontFamily: 'Geist',
          fontSize: 27,
          lineHeight: 1.38,
          color: BRAND.inkMuted,
          maxWidth: 980,
        },
        post.description,
      ),
      tags.length > 0
        ? box({ marginTop: 30, gap: 12, flexWrap: 'wrap' }, [
            ...tags.map((tag) =>
              box(
                {
                  fontFamily: 'Geist Mono',
                  fontSize: 17,
                  color: BRAND.accent,
                  backgroundColor: BRAND.bgSurface,
                  border: `1px solid ${BRAND.surfaceBorder}`,
                  borderRadius: 10,
                  padding: '8px 16px',
                },
                `#${tag}`,
              ),
            ),
          ])
        : box({}),
    ]),
    footerLeft: `IAMABDULREHMAN.VERCEL.APP/WRITING/${post.slug.toUpperCase()}`,
    footerRight: 'ARTICLE',
  })
}

// 1. Ensure PWA icons in public/ stay synced with assets-src/01-svg/ar-favicon.svg
const faviconSvg = await readFile(
  path.resolve('assets-src/01-svg/ar-favicon.svg'),
  'utf8',
)
for (const size of [192, 512]) {
  const resvg = new Resvg(faviconSvg, { fitTo: { mode: 'width', value: size } })
  await writeFile(path.resolve(`public/icon-${size}.png`), resvg.render().asPng())
}

// 2. Ensure OG directories exist
await mkdir(path.resolve('public/og/projects'), { recursive: true })
await mkdir(path.resolve('public/og/writing'), { recursive: true })

// 3. Generate default + SnapType OG images
await writeFile(
  path.resolve('public/og/default.png'),
  await renderPng(defaultOgElement()),
)
await writeFile(
  path.resolve('public/og/snaptype.png'),
  await renderPng(snaptypeOgElement()),
)

// 4. Generate per-project OG images
for (const project of projects) {
  await writeFile(
    path.resolve(`public/og/projects/${project.slug}.png`),
    await renderPng(projectOgElement(project)),
  )
}

// 5. Generate per-article OG images
const writingDir = path.resolve('src/content/writing')
const writingFiles = (await readdir(writingDir)).filter((f) => f.endsWith('.mdx'))
let writingCount = 0
for (const filename of writingFiles) {
  const source = await readFile(path.join(writingDir, filename), 'utf8')
  const frontmatter = parse(
    source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '',
  )
  if (frontmatter.draft) continue
  const slug = filename.replace(/\.mdx$/, '')
  await writeFile(
    path.resolve(`public/og/writing/${slug}.png`),
    await renderPng(writingOgElement({ slug, ...frontmatter })),
  )
  writingCount += 1
}

console.log(
  `Generated icon-192.png, icon-512.png, og/default.png, og/snaptype.png, ${projects.length} project OG images, and ${writingCount} writing OG images.`,
)
