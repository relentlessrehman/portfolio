import { Link } from '@tanstack/react-router'
import { ArrowUpRight, Github, Presentation } from 'lucide-react'
import { StatusBadge } from '#/components/shared/StatusBadge'
import { formatDuration, formatTimeline } from '../lib/case-study'
import type { EngineeringMetrics, Project } from '#/content/schemas/project'

const engineeringLabels: Record<keyof EngineeringMetrics, string> = {
  commits: 'Commits',
  features: 'Features',
  pages: 'Pages',
  apiRoutes: 'API routes',
  databaseTables: 'Database tables',
  users: 'Users',
  performanceScore: 'Performance score',
  lighthouseScore: 'Lighthouse score',
}

/** Engineering dossier panel: status, role, execution scope, dates, structured metrics, quiet links. */
export function ProjectMeta({ project }: { project: Project }) {
  const facts: Array<{ label: string; value: string }> = [
    { label: 'Role', value: project.role },
    {
      label: 'Execution',
      value:
        project.teamSize === 1
          ? 'Solo engineered'
          : `${project.teamSize} engineers`,
    },
    { label: 'Timeline', value: formatTimeline(project.timeline) },
    { label: 'Duration', value: formatDuration(project.timeline) },
    ...(project.version ? [{ label: 'Version', value: project.version }] : []),
    ...(project.difficulty
      ? [{ label: 'Complexity', value: capitalize(project.difficulty) }]
      : []),
    { label: 'Technologies', value: String(project.techStack.length) },
    ...Object.entries(project.engineering ?? {}).map(([key, value]) => ({
      label: engineeringLabels[key as keyof EngineeringMetrics],
      value: String(value),
    })),
  ]

  const hasLinks = Boolean(
    project.links.live || project.links.github || project.links.presentation,
  )

  return (
    <div className="rounded-2xl border border-white/[0.11] bg-gradient-to-b from-[#0e1322]/90 to-[#080b14]/95 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
        <span className="font-mono text-[10.5px] tracking-[0.14em] text-muted-foreground uppercase">
          Specifications
        </span>
        <StatusBadge status={project.status} />
      </div>

      <dl className="mt-4 space-y-3">
        {facts.map((fact) => (
          <div
            key={fact.label}
            className="flex items-baseline justify-between gap-4"
          >
            <dt className="text-[12.5px] text-muted-foreground">
              {fact.label}
            </dt>
            <dd className="text-right text-[12.5px] font-medium text-foreground">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>

      {hasLinks ? (
        <div className="mt-5 flex flex-col gap-2 border-t border-white/[0.08] pt-4 print:hidden">
          {project.links.live ? (
            <a
              href={project.links.live}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-xl border border-white/[0.09] bg-white/[0.03] px-3.5 py-2 text-[12.5px] font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent"
            >
              <span>Live product</span>
              <ArrowUpRight
                className="size-3.5 text-muted-foreground"
                aria-hidden
              />
            </a>
          ) : null}
          {project.slug === 'stayza' ? (
            <>
              <a
                href="https://www.stayza.pk/about"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-white/[0.09] bg-white/[0.03] px-3.5 py-2 text-[12.5px] font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent"
              >
                <span>About Stayza</span>
                <ArrowUpRight
                  className="size-3.5 text-muted-foreground"
                  aria-hidden
                />
              </a>
              <a
                href="https://www.stayza.pk/founder"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-white/[0.09] bg-white/[0.03] px-3.5 py-2 text-[12.5px] font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent"
              >
                <span>Founder &amp; CEO profile</span>
                <ArrowUpRight
                  className="size-3.5 text-muted-foreground"
                  aria-hidden
                />
              </a>
            </>
          ) : null}
          {project.links.presentation ? (
            <Link
              to={project.links.presentation}
              reloadDocument
              className="flex items-center justify-between rounded-xl border border-white/[0.09] bg-white/[0.03] px-3.5 py-2 text-[12.5px] font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent"
            >
              <span>View presentation</span>
              <Presentation
                className="size-3.5 text-muted-foreground"
                aria-hidden
              />
            </Link>
          ) : null}
          {project.links.github ? (
            <a
              href={project.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-xl border border-white/[0.09] bg-white/[0.03] px-3.5 py-2 text-[12.5px] font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent"
            >
              <span>Source repository</span>
              <Github className="size-3.5 text-muted-foreground" aria-hidden />
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}
