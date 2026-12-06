import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { StatusBadge } from './StatusBadge'
import type { Project } from '#/content/schemas/project'

const MAX_TECH_ITEMS = 5

interface ProjectCardProps {
  project: Project
}

/** Card used on the projects grid and related projects: links to the case study. */
export function ProjectCard({ project }: ProjectCardProps) {
  const overflow = project.techStack.length - MAX_TECH_ITEMS

  return (
    <Link
      to="/projects/$slug"
      params={{ slug: project.slug }}
      className="group block h-full"
    >
      <article className="flex h-full flex-col rounded-2xl border border-border bg-[#0c101d]/75 p-5 transition-[border-color,transform] duration-(--duration-base) group-hover:-translate-y-1 group-hover:border-border-strong motion-reduce:group-hover:translate-y-0 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-title-2 font-semibold tracking-[-0.025em] text-foreground transition-colors group-hover:text-accent">
            {project.name}
          </h3>
          <StatusBadge status={project.status} className="mt-1 shrink-0" />
        </div>
        <p className="mt-1 font-mono text-[12px] text-subtle-foreground">
          {project.tagline}
        </p>
        <p className="mt-4 flex-1 text-body text-muted-foreground">
          {project.summary}
        </p>
        <p
          className="mt-5 font-mono text-[11px] tracking-[0.04em] text-subtle-foreground"
          aria-label="Technologies used"
        >
          {project.techStack.slice(0, MAX_TECH_ITEMS).join(' · ')}
          {overflow > 0 ? ` · +${overflow}` : ''}
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-hairline pt-4">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px] font-medium text-accent">
            Read case study
            <ArrowRight
              className="size-3.5 transition-transform duration-(--duration-fast) group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
              aria-hidden
            />
          </span>
          {project.links.live ? (
            <span className="font-mono text-[11px] text-subtle-foreground">
              Live ↗
            </span>
          ) : project.links.github ? (
            <span className="font-mono text-[11px] text-subtle-foreground">
              GitHub ↗
            </span>
          ) : null}
        </div>
      </article>
    </Link>
  )
}
