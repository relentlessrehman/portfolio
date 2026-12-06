import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { content, featuredProjects } from '#/content'
import { seoHead } from '#/lib/seo/meta'
import { webPageJsonLd } from '#/lib/seo/jsonld'
import { formatDate } from '#/lib/dates'
import { JsonLd } from '#/components/shared/JsonLd'
import { Breadcrumbs } from '#/components/shared/Breadcrumbs'
import { Container } from '#/components/shared/Container'
import { SectionHeader } from '#/components/shared/SectionHeader'
import { SkillIconCard } from '#/components/shared/SkillIconCard'
import { Reveal } from '#/components/motion/Reveal'

export const Route = createFileRoute('/now')({
  head: () =>
    seoHead({
      title: 'Now',
      description: 'What Abdul Rehman is focused on right now.',
      path: '/now',
    }),
  component: NowPage,
})

function NowPage() {
  const current = featuredProjects.at(0)

  return (
    <Container className="py-section-sm" size="prose">
      <div className="mb-8 print:hidden">
        <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Now' }]} />
      </div>
      <JsonLd
        data={webPageJsonLd({
          path: '/now',
          name: 'Now — What Abdul Rehman is building',
          description: 'What Abdul Rehman is focused on right now.',
        })}
      />
      <SectionHeader
        as="h1"
        eyebrow="Now"
        title="What I am building now"
        description={`Last updated ${formatDate(content.now.updatedAt)}`}
      />

      <Reveal>
        {content.now.note ? (
          <p className="mb-8 text-body-lg text-muted-foreground">
            {content.now.note}
          </p>
        ) : null}

        <h2 className="mb-4 font-mono text-[11px] tracking-[0.14em] text-accent uppercase">
          Current focus
        </h2>
        <ul className="space-y-3">
          {content.profile.currentFocus.map((item) => (
            <li
              key={item}
              className="flex gap-3 text-body-lg text-muted-foreground"
            >
              <span
                className="mt-3 size-1.5 shrink-0 rounded-full bg-accent"
                aria-hidden
              />
              {item}
            </li>
          ))}
        </ul>

        {current ? (
          <div className="mt-10 rounded-2xl border border-border bg-[#0c101d]/75 p-6">
            <h2 className="font-mono text-[11px] tracking-[0.14em] text-accent uppercase">
              Flagship
            </h2>
            <p className="mt-2 font-display text-title-3 font-semibold text-foreground">
              {current.name}
            </p>
            <p className="mt-1 text-body text-muted-foreground">
              {current.tagline}
            </p>
            <Link
              to="/projects/$slug"
              params={{ slug: current.slug }}
              className="mt-3 inline-flex items-center gap-1 font-mono text-[11.5px] text-accent hover:underline"
            >
              Read the case study
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        ) : null}

        {content.learningTopics.length > 0 ? (
          <div className="mt-10">
            <h2 className="mb-4 font-mono text-[11px] tracking-[0.14em] text-subtle-foreground uppercase">
              Learning
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {content.learningTopics.map((topic) => (
                <li key={topic}>
                  <SkillIconCard name={topic} variant="learning" />
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Reveal>
    </Container>
  )
}
