import { createFileRoute } from '@tanstack/react-router'
import { Trophy } from 'lucide-react'
import { content } from '#/content'
import { seoHead } from '#/lib/seo/meta'
import { collectionPageJsonLd } from '#/lib/seo/jsonld'
import { JsonLd } from '#/components/shared/JsonLd'
import { Breadcrumbs } from '#/components/shared/Breadcrumbs'
import { Container } from '#/components/shared/Container'
import { SectionHeader } from '#/components/shared/SectionHeader'
import { Reveal } from '#/components/motion/Reveal'

export const Route = createFileRoute('/achievements')({
  head: () =>
    seoHead({
      title: 'Achievements',
      description:
        'Awards, competition results, and milestones including GDGoC NUST x Capital Youth Expo 2026, Top 55 PIEAS NSTC, and founding Stayza.',
      path: '/achievements',
    }),
  component: AchievementsPage,
})

function AchievementsPage() {
  return (
    <Container className="py-section-sm">
      <div className="mb-8 print:hidden">
        <Breadcrumbs
          items={[{ name: 'Home', path: '/' }, { name: 'Achievements' }]}
        />
      </div>
      <JsonLd
        data={collectionPageJsonLd({
          path: '/achievements',
          name: 'Achievements & Recognition — Abdul Rehman',
          description:
            'Competition results, academic honors, and founder milestones.',
          items: content.achievements.map((a) => ({
            name: a.title,
            url: '/achievements',
            description: a.description,
          })),
        })}
      />
      <SectionHeader
        as="h1"
        eyebrow="Achievements"
        title="Milestones & recognition"
      />

      <ul className="grid gap-4 sm:grid-cols-2">
        {content.achievements.map((achievement, index) => (
          <li key={achievement.id}>
            <Reveal
              delay={index * 0.06}
              className="flex h-full gap-4 rounded-2xl border border-border bg-[#0c101d]/75 p-6"
            >
              <Trophy
                className="mt-1 size-5 shrink-0 text-accent"
                aria-hidden
              />
              <div>
                <h2 className="font-display text-body font-semibold text-foreground">
                  {achievement.title}
                </h2>
                {achievement.year ? (
                  <p className="mt-0.5 font-mono text-[11px] text-accent">
                    {achievement.year}
                  </p>
                ) : null}
                {achievement.description ? (
                  <p className="mt-2 text-small text-muted-foreground">
                    {achievement.description}
                  </p>
                ) : null}
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </Container>
  )
}
