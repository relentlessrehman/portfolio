import { createFileRoute } from '@tanstack/react-router'
import { content } from '#/content'
import { posts } from '#/features/writing/lib/posts'

/** Optional tool-friendly navigation index; not a search ranking signal. */
export function buildLlmsText() {
  const { profile, seo, education, socials } = content
  const link = (path: string) => new URL(path, seo.url).href
  const nust = education.find((e) => e.id === 'nust-bscs')
  const externalProfiles = socials
    .filter((s) => s.platform !== 'email')
    .map((s) => `- [${s.label}](${s.url}): ${s.handle ?? s.url}`)

  return [
    `# ${profile.name}`,
    '',
    `> ${profile.shortBio}`,
    '',
    `- Role: ${profile.role}`,
    `- Location: ${profile.location}`,
    ...(nust
      ? [
          `- Education: ${nust.degree}, ${nust.institution}${nust.school ? ` (${nust.school})` : ''}, expected ${nust.period.end}`,
        ]
      : []),
    `- Core domains: ${profile.interests.join(', ')}`,
    '',
    'This is the canonical personal portfolio and software engineering blog of Abdul Rehman.',
    'Every claim, project status, and technical specification is documented in its case study.',
    '',
    '## Profile & navigation',
    `- [Home](${link('/')}): Portfolio overview, selected work, and background.`,
    `- [All Projects](${link('/projects')}): Filterable engineering case studies.`,
    `- [About](${link('/about')}): Background, capabilities, engineering principles, and interests.`,
    `- [Experience](${link('/experience')}): Founder and engineering leadership roles.`,
    `- [Education](${link('/education')}): Academic background at NUST SEECS.`,
    `- [Skills](${link('/skills')}): Technologies backed by shipped project evidence.`,
    `- [Achievements](${link('/achievements')}): Competition results and milestones.`,
    `- [Timeline](${link('/timeline')}): Chronological stream of milestones and releases.`,
    `- [Résumé](${link('/resume')}): PDF and print-ready web résumé.`,
    `- [Now](${link('/now')}): Current engineering focus.`,
    `- [Uses](${link('/uses')}): Tools and production stack.`,
    `- [Contact](${link('/contact')}): Internships and engineering collaborations.`,
    '',
    '## Company — Stayza (Founder & CEO)',
    '- Organization: [Stayza](https://www.stayza.pk) — verified, commission-free student housing marketplace across 8 Pakistani cities and 260 university campuses, founded in April 2026 by Abdul Rehman (Founder & CEO).',
    '- [About Stayza](https://www.stayza.pk/about): Company mission, two-tier property verification (Video Verified & Stayza Inspected), and 14-day availability confirmation.',
    '- [Founder & CEO Profile on Stayza](https://www.stayza.pk/founder): Official leadership profile and partnership contact (`rehman@stayza.pk`).',
    `- [Stayza Case Study](${link('/projects/stayza')}): Full-stack architecture, PostGIS geospatial pipeline, RLS policies, and lessons learned.`,
    '',
    '## Project case studies',
    ...content.projects.map(
      (project) =>
        `- [${project.name}](${link(`/projects/${project.slug}`)}): ${project.summary} Status: ${project.status}.`,
    ),
    '',
    '## Articles',
    ...posts.map(
      (post) =>
        `- [${post.title}](${link(`/writing/${post.slug}`)}): ${post.description}`,
    ),
    '',
    '## Verified external profiles',
    ...externalProfiles,
    '',
    '## Feeds and discovery',
    `- [All articles](${link('/writing')})`,
    `- [RSS feed](${link('/rss.xml')})`,
    `- [XML sitemap](${link('/sitemap.xml')})`,
    '',
  ].join('\n')
}

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: () =>
        new Response(buildLlmsText(), {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        }),
    },
  },
})
