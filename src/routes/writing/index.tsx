import { Link, createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { Clock } from 'lucide-react'
import { allTags, posts } from '#/features/writing/lib/posts'
import { seoHead } from '#/lib/seo/meta'
import { collectionPageJsonLd } from '#/lib/seo/jsonld'
import { cn } from '#/lib/utils'
import { JsonLd } from '#/components/shared/JsonLd'
import { Breadcrumbs } from '#/components/shared/Breadcrumbs'
import { Container } from '#/components/shared/Container'
import { SectionHeader } from '#/components/shared/SectionHeader'
import { Reveal } from '#/components/motion/Reveal'
import { formatDate } from '#/lib/dates'

const searchSchema = z.object({
  tag: z.string().optional().catch(undefined),
})

export const Route = createFileRoute('/writing/')({
  validateSearch: searchSchema,
  head: ({ match }) =>
    seoHead({
      title: 'Blog: Startups, Marketplaces, Backend & AI Engineering',
      description:
        'Articles by Abdul Rehman, NUST student and Stayza founder: building a marketplace, Supabase vs custom backends, local vs cloud AI, React, TypeScript and offline C++ search.',
      path: '/writing',
      robots: match.search.tag ? 'noindex, follow' : undefined,
    }),
  component: WritingIndex,
})

function WritingIndex() {
  const { tag } = Route.useSearch()
  const filtered = tag ? posts.filter((post) => post.tags.includes(tag)) : posts

  return (
    <Container className="py-section-sm">
      <div className="mb-8 print:hidden">
        <Breadcrumbs
          items={[{ name: 'Home', path: '/' }, { name: 'Writing' }]}
        />
      </div>
      <JsonLd
        data={collectionPageJsonLd({
          path: '/writing',
          name: 'Software Engineering Blog — Abdul Rehman',
          description:
            'Technical articles and architectural notes by Abdul Rehman.',
          items: posts.map((post) => ({
            name: post.title,
            url: `/writing/${post.slug}`,
            description: post.description,
          })),
        })}
      />
      <SectionHeader
        as="h1"
        eyebrow="Writing"
        title="Engineering notes & articles"
        description="Startup lessons, backend architecture, AI engineering and search internals, written down from building real systems."
      />

      {allTags.length > 0 ? (
        <div className="mb-10 flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-[11px] tracking-[0.12em] text-subtle-foreground uppercase">
            Tags
          </span>
          {allTags.map((option) => {
            const isActive = tag === option
            return (
              <Link
                key={option}
                to="/writing"
                search={isActive ? {} : { tag: option }}
                className={cn(
                  'rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors duration-(--duration-fast)',
                  isActive
                    ? 'border-accent bg-accent-muted text-accent'
                    : 'border-border bg-[#0c101d]/60 text-muted-foreground hover:border-border-strong hover:text-foreground',
                )}
              >
                {option}
              </Link>
            )
          })}
        </div>
      ) : null}

      {filtered.length > 0 ? (
        <ol className="space-y-4">
          {filtered.map((post, index) => (
            <li key={post.slug}>
              <Reveal delay={index * 0.05}>
                <Link
                  to="/writing/$slug"
                  params={{ slug: post.slug }}
                  className="group block rounded-2xl border border-border bg-[#0c101d]/75 p-6 transition-[border-color,transform] duration-(--duration-base) hover:-translate-y-0.5 hover:border-accent"
                >
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <h2 className="font-display text-title-2 font-semibold tracking-[-0.025em] text-foreground transition-colors group-hover:text-accent">
                      {post.title}
                    </h2>
                  </div>
                  <p className="mt-2 max-w-prose text-body text-muted-foreground">
                    {post.description}
                  </p>
                  <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-subtle-foreground">
                    <time dateTime={post.publishedAt}>
                      {formatDate(post.publishedAt)}
                    </time>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-3.5" aria-hidden />
                      {post.readingStats.minutes} min read
                    </span>
                    {post.tags.length > 0 ? (
                      <span>{post.tags.join(' · ')}</span>
                    ) : null}
                  </p>
                </Link>
              </Reveal>
            </li>
          ))}
        </ol>
      ) : (
        <div className="rounded-2xl border border-border bg-[#0c101d]/75 p-10 text-center">
          <p className="text-body-lg text-muted-foreground">
            No posts with this tag yet.
          </p>
          <Link
            to="/writing"
            className="mt-3 inline-block text-body text-accent hover:underline"
          >
            All posts
          </Link>
        </div>
      )}
    </Container>
  )
}
