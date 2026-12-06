import { createFileRoute } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { publishedExperience } from '#/content'
import { seoHead } from '#/lib/seo/meta'
import { webPageJsonLd } from '#/lib/seo/jsonld'
import { JsonLd } from '#/components/shared/JsonLd'
import { Breadcrumbs } from '#/components/shared/Breadcrumbs'
import { Container } from '#/components/shared/Container'
import { SectionHeader } from '#/components/shared/SectionHeader'
import { SkillIconCard } from '#/components/shared/SkillIconCard'
import { Reveal } from '#/components/motion/Reveal'

export const Route = createFileRoute('/experience')({
  head: () =>
    seoHead({
      title: 'Experience',
      description:
        'Founder, systems engineering, and community leadership roles held by Abdul Rehman.',
      path: '/experience',
    }),
  component: ExperiencePage,
})

function formatPeriod(start: string, end?: string): string {
  const startYear = start.slice(0, 4)
  const endYear = end ? end.slice(0, 4) : 'Present'
  return startYear === endYear ? startYear : `${startYear} - ${endYear}`
}

function ExperiencePage() {
  return (
    <Container className="py-section-sm">
      <div className="mb-8 print:hidden">
        <Breadcrumbs
          items={[{ name: 'Home', path: '/' }, { name: 'Experience' }]}
        />
      </div>
      <JsonLd
        data={webPageJsonLd({
          path: '/experience',
          name: 'Experience & Leadership — Abdul Rehman',
          description:
            'Founder, systems engineering, and community leadership roles held by Abdul Rehman.',
        })}
      />
      <SectionHeader
        as="h1"
        eyebrow="Experience & Leadership"
        title="Where I have built & led"
        description="Founder ownership and technical leadership across production software and student developer communities."
      />

      <ol className="relative space-y-10 border-l border-border pl-8">
        {publishedExperience.map((entry, index) => (
          <li key={entry.id} className="relative">
            <Reveal delay={index * 0.08}>
              <span
                className="absolute top-2 -left-[37px] size-[11px] rounded-full border-2 border-background bg-accent"
                aria-hidden
              />
              <p className="font-mono text-[11.5px] text-accent">
                {formatPeriod(entry.start, entry.end)}
              </p>
              <h2 className="mt-1 font-display text-title-3 font-semibold text-foreground">
                {entry.role} ·{' '}
                {entry.organizationUrl ? (
                  <a
                    href={entry.organizationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 text-foreground underline-offset-4 hover:underline"
                  >
                    {entry.organization}
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </a>
                ) : (
                  entry.organization
                )}
              </h2>
              <p className="mt-2 max-w-prose text-body text-muted-foreground">
                {entry.summary}
              </p>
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
              {entry.techStack.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {entry.techStack.map((tech) => (
                    <li key={tech}>
                      <SkillIconCard name={tech} size="sm" />
                    </li>
                  ))}
                </ul>
              ) : null}
            </Reveal>
          </li>
        ))}

        <li className="relative">
          <Reveal delay={0.14}>
            <span
              className="absolute top-2 -left-[37px] size-[11px] rounded-full border-2 border-background bg-accent-2"
              aria-hidden
            />
            <p className="font-mono text-[11.5px] text-accent">2026 - 2027</p>
            <h2 className="mt-1 font-display text-title-3 font-semibold text-foreground">
              Curriculum Builder ·{' '}
              <a
                href="https://github.com/rehmanoncloud9/Learn-your-own-x"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-0.5 text-foreground underline-offset-4 hover:underline"
              >
                GDGoC NUST (Learn-your-own-x)
                <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
            </h2>
            <p className="mt-2 max-w-prose text-body text-muted-foreground">
              University-led technical initiative building open hands-on
              learning modules to equip students across software and systems
              engineering for the GDGoC 2026-27 tenure.
            </p>
          </Reveal>
        </li>
      </ol>
    </Container>
  )
}
