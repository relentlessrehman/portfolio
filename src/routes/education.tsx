import { createFileRoute } from '@tanstack/react-router'
import { content } from '#/content'
import { seoHead } from '#/lib/seo/meta'
import { webPageJsonLd } from '#/lib/seo/jsonld'
import { JsonLd } from '#/components/shared/JsonLd'
import { Breadcrumbs } from '#/components/shared/Breadcrumbs'
import { Container } from '#/components/shared/Container'
import { SectionHeader } from '#/components/shared/SectionHeader'
import { Reveal } from '#/components/motion/Reveal'
import { formatDate } from '#/lib/dates'

export const Route = createFileRoute('/education')({
  head: () =>
    seoHead({
      title: 'Education',
      description:
        'BS Computer Science at NUST SEECS in Islamabad and prior academic foundations.',
      path: '/education',
    }),
  component: EducationPage,
})

function formatPeriod(period: {
  start?: string
  end: number
  expected: boolean
}): string {
  const end = period.expected ? `${period.end} (expected)` : String(period.end)
  return period.start ? `${formatDate(period.start)} - ${end}` : end
}

function EducationPage() {
  return (
    <Container className="py-section-sm">
      <div className="mb-8 print:hidden">
        <Breadcrumbs
          items={[{ name: 'Home', path: '/' }, { name: 'Education' }]}
        />
      </div>
      <JsonLd
        data={webPageJsonLd({
          path: '/education',
          name: 'Education — Abdul Rehman',
          description:
            'BS Computer Science at NUST SEECS in Islamabad and prior academic foundations.',
        })}
      />
      <SectionHeader
        as="h1"
        eyebrow="Education"
        title="Academic background"
        description="Building systems fundamentals alongside production engineering."
      />

      <ol className="space-y-5">
        {content.education.map((entry, index) => (
          <li key={entry.id}>
            <Reveal
              delay={index * 0.08}
              className="rounded-2xl border border-border bg-[#0c101d]/75 p-6 md:p-8"
            >
              <p className="font-mono text-[11.5px] text-accent">
                {formatPeriod(entry.period)}
              </p>
              <h2 className="mt-2 font-display text-title-2 font-semibold text-foreground">
                {entry.degree}
              </h2>
              {entry.institution ? (
                <p className="mt-1 text-body text-muted-foreground">
                  {entry.institution}
                  {entry.school ? ` · ${entry.school}` : ''}
                </p>
              ) : null}
              {entry.location ? (
                <p className="mt-1 font-mono text-[11.5px] text-subtle-foreground">
                  {entry.location}
                </p>
              ) : null}
              {entry.summary ? (
                <p className="mt-4 max-w-prose text-body text-muted-foreground">
                  {entry.summary}
                </p>
              ) : null}
              {entry.highlights.length > 0 ? (
                <ul className="mt-4 max-w-prose space-y-2">
                  {entry.highlights.map((highlight) => (
                    <li
                      key={highlight.slice(0, 40)}
                      className="flex gap-2.5 text-body text-muted-foreground"
                    >
                      <span
                        className="mt-2.5 size-1 shrink-0 rounded-full bg-accent"
                        aria-hidden
                      />
                      {highlight}
                    </li>
                  ))}
                </ul>
              ) : null}
            </Reveal>
          </li>
        ))}
      </ol>
    </Container>
  )
}
