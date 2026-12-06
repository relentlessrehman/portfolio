import { Link, createFileRoute } from '@tanstack/react-router'
import { Code2 } from 'lucide-react'
import { content, projectsUsingSkill } from '#/content'
import { seoHead } from '#/lib/seo/meta'
import { collectionPageJsonLd } from '#/lib/seo/jsonld'
import { getTechIcon } from '#/lib/tech-icons'
import { JsonLd } from '#/components/shared/JsonLd'
import { Breadcrumbs } from '#/components/shared/Breadcrumbs'
import { Container } from '#/components/shared/Container'
import { SectionHeader } from '#/components/shared/SectionHeader'
import { SkillIconCard } from '#/components/shared/SkillIconCard'
import { Reveal } from '#/components/motion/Reveal'
import type { SkillCategory } from '#/content/schemas/skill'

export const Route = createFileRoute('/skills')({
  head: () =>
    seoHead({
      title: 'Skills',
      description:
        'Technologies Abdul Rehman builds with: every skill backed by the shipped projects and systems that use it.',
      path: '/skills',
    }),
  component: SkillsPage,
})

const categoryLabels: Record<SkillCategory, string> = {
  language: 'Languages',
  frontend: 'Frontend & Graphics',
  backend: 'Backend & APIs',
  database: 'Databases & Geo',
  tools: 'Tools & Platforms',
  concepts: 'Systems & Architecture Concepts',
}

const categoryOrder: Array<SkillCategory> = [
  'language',
  'frontend',
  'backend',
  'database',
  'tools',
  'concepts',
]

function SkillsPage() {
  return (
    <Container className="py-section-sm">
      <div className="mb-8 print:hidden">
        <Breadcrumbs
          items={[{ name: 'Home', path: '/' }, { name: 'Skills' }]}
        />
      </div>
      <JsonLd
        data={collectionPageJsonLd({
          path: '/skills',
          name: 'Technical Skills & Systems Stack — Abdul Rehman',
          description:
            'Technologies Abdul Rehman builds with: TypeScript, React, TanStack Start, Next.js, C++, Python, PostgreSQL, PostGIS, Supabase, React Native, and Kotlin.',
          items: content.skills.slice(0, 20).map((skill) => ({
            name: skill.name,
            url: '/skills',
          })),
        })}
      />
      <SectionHeader
        as="h1"
        eyebrow="Skills"
        title="What I build with"
        description="No percentages or arbitrary ratings. Every skill links directly to the shipped projects and systems that prove it."
      />

      <div className="space-y-12">
        {categoryOrder.map((category, categoryIndex) => {
          const group = content.skills.filter(
            (skill) => skill.category === category,
          )
          if (group.length === 0) return null
          return (
            <Reveal key={category} delay={Math.min(categoryIndex * 0.04, 0.2)}>
              <section>
                <div className="mb-4 flex items-baseline justify-between border-b border-hairline pb-2.5">
                  <h2 className="font-mono text-[11px] tracking-[0.14em] text-accent uppercase">
                    {categoryLabels[category]}
                  </h2>
                  <span className="font-mono text-[11px] text-subtle-foreground">
                    {group.length}
                  </span>
                </div>
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {group.map((skill) => {
                    const evidence = projectsUsingSkill(skill.name)
                    const iconEntry = getTechIcon(skill.name)
                    const Icon = iconEntry?.icon ?? Code2
                    return (
                      <div
                        key={skill.name}
                        className="rounded-2xl border border-border bg-[#0c101d]/75 p-4.5 transition-colors hover:border-border-strong"
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon
                            className="size-4.5 shrink-0"
                            style={
                              iconEntry?.color
                                ? { color: iconEntry.color }
                                : undefined
                            }
                            aria-hidden
                          />
                          <h3 className="font-display text-body font-semibold text-foreground">
                            {skill.name}
                          </h3>
                        </div>
                        {evidence.length > 0 ? (
                          <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5">
                            {evidence.map((project) => (
                              <li key={project.slug}>
                                <Link
                                  to="/projects/$slug"
                                  params={{ slug: project.slug }}
                                  className="font-mono text-[11.5px] text-accent hover:underline"
                                >
                                  {project.name} →
                                </Link>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-2.5 text-small text-subtle-foreground">
                            Coursework &amp; systems engineering
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              </section>
            </Reveal>
          )
        })}

        {content.learningTopics.length > 0 ? (
          <Reveal delay={0.2}>
            <section className="border-t border-border pt-10">
              <h2 className="mb-4 font-mono text-[11px] tracking-[0.14em] text-accent uppercase">
                Currently studying
              </h2>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {content.learningTopics.map((topic) => (
                  <li key={topic}>
                    <SkillIconCard name={topic} variant="learning" />
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>
        ) : null}
      </div>
    </Container>
  )
}
