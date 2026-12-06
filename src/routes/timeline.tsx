import { Link, createFileRoute } from '@tanstack/react-router'
import { seoHead } from '#/lib/seo/meta'
import { webPageJsonLd } from '#/lib/seo/jsonld'
import { timelineByPeriod } from '#/features/timeline/lib/build-timeline'
import { JsonLd } from '#/components/shared/JsonLd'
import { Breadcrumbs } from '#/components/shared/Breadcrumbs'
import { Container } from '#/components/shared/Container'
import { SectionHeader } from '#/components/shared/SectionHeader'
import { Reveal } from '#/components/motion/Reveal'
import ContributionSkyline from '#/components/ui/contribution-skyline'
import {
  PORTFOLIO_COMMIT_DAYS,
  PORTFOLIO_COMMIT_END_DATE,
  getSprintLabel,
} from '#/features/portfolio-v3/config/commitData'
import { cn } from '#/lib/utils'
import type { TimelineCategory } from '#/features/timeline/lib/build-timeline'

export const Route = createFileRoute('/timeline')({
  head: () =>
    seoHead({
      title: 'Timeline',
      description:
        'Chronological engineering stream: education, projects, experience, achievements, and releases.',
      path: '/timeline',
    }),
  component: TimelinePage,
})

const categoryStyles: Record<TimelineCategory, { label: string; dot: string }> =
  {
    education: { label: 'Education', dot: 'bg-success' },
    experience: { label: 'Experience', dot: 'bg-accent' },
    project: { label: 'Project', dot: 'bg-warning' },
    achievement: { label: 'Achievement', dot: 'bg-accent' },
    certification: { label: 'Certification', dot: 'bg-success' },
    milestone: { label: 'Milestone', dot: 'bg-subtle-foreground' },
  }

function TimelinePage() {
  const periods = timelineByPeriod()

  return (
    <Container className="py-section-sm">
      <div className="mb-8 print:hidden">
        <Breadcrumbs
          items={[{ name: 'Home', path: '/' }, { name: 'Timeline' }]}
        />
      </div>
      <JsonLd
        data={webPageJsonLd({
          path: '/timeline',
          name: 'Engineering Timeline — Abdul Rehman',
          description:
            'Chronological engineering stream: education, projects, experience, achievements, and releases.',
        })}
      />
      <SectionHeader
        as="h1"
        eyebrow="Timeline"
        title="The trajectory, in order"
        description="Education, shipped software, founder milestones, and recognition derived from one chronological stream."
      />

      <ContributionSkyline
        title="52-Week Shipping Cadence"
        data={PORTFOLIO_COMMIT_DAYS}
        endDate={PORTFOLIO_COMMIT_END_DATE}
        palette={['#121a2d', '#123857', '#0e6392', '#0ea5e9', '#38bdf8']}
        noun={['commit', 'commits']}
        defaultSkyline={true}
        autoplay={false}
        sound={false}
        getContextLabel={getSprintLabel}
        className="mb-12"
      />

      <div className="space-y-12">
        {periods.map(({ key, label, events }) => (
          <section key={key}>
            <h2 className="mb-6 font-display text-title-1 font-semibold tracking-[-0.03em] text-foreground">
              {label}
            </h2>
            <ol className="relative space-y-6 border-l border-border pl-8">
              {events.map((event, index) => {
                const style = categoryStyles[event.category]
                const body = (
                  <>
                    <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.1em] text-subtle-foreground uppercase">
                      <span
                        className={cn('size-2 rounded-full', style.dot)}
                        aria-hidden
                      />
                      {style.label}
                    </p>
                    <h3 className="mt-1.5 font-display text-body font-semibold text-foreground">
                      {event.title}
                    </h3>
                    {event.subtitle ? (
                      <p className="mt-0.5 text-small text-muted-foreground">
                        {event.subtitle}
                      </p>
                    ) : null}
                    {event.description ? (
                      <p className="mt-2 max-w-prose text-small text-muted-foreground">
                        {event.description}
                      </p>
                    ) : null}
                  </>
                )
                return (
                  <li key={event.id} className="relative">
                    <Reveal delay={Math.min(index * 0.05, 0.3)}>
                      <span
                        className="absolute top-1.5 -left-[37px] size-[11px] rounded-full border-2 border-background bg-border-strong"
                        aria-hidden
                      />
                      {event.href ? (
                        <Link
                          to={event.href}
                          className="group -m-2.5 block rounded-xl p-2.5 transition-colors hover:bg-surface-raised"
                        >
                          {body}
                        </Link>
                      ) : (
                        body
                      )}
                    </Reveal>
                  </li>
                )
              })}
            </ol>
          </section>
        ))}
      </div>
    </Container>
  )
}
