import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { StatusBadge } from './StatusBadge'
import type { Project } from '#/content/schemas/project'

const MAX_TECH_ITEMS = 3

interface ProjectCardProps {
  project: Project
}

/** Compact luxury card used on the projects archive and related case studies. */
export function ProjectCard({ project }: ProjectCardProps) {
  const displayTech = project.techStack.slice(0, MAX_TECH_ITEMS)

  return (
    <Link
      to="/projects/$slug"
      params={{ slug: project.slug }}
      className="group block h-full"
    >
      <article className="flex h-full flex-col justify-between rounded-2xl border border-white/[0.11] bg-gradient-to-b from-[#0e1322]/90 to-[#080b14]/95 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-[border-color,transform,box-shadow] duration-(--duration-base) group-hover:-translate-y-0.5 group-hover:border-white/[0.24] group-hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_16px_36px_-18px_rgba(0,0,0,0.8)] motion-reduce:group-hover:translate-y-0">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-[1.2rem] leading-tight font-semibold tracking-[-0.025em] text-foreground transition-colors group-hover:text-accent">
              {project.name}
            </h3>
            <StatusBadge status={project.status} className="shrink-0" />
          </div>

          <p className="mt-1 line-clamp-1 font-serif text-[0.98rem] text-foreground/80 italic">
            {project.tagline}
          </p>

          <p className="mt-3 line-clamp-2 text-[13.5px] leading-[1.58] text-muted-foreground">
            {project.summary}
          </p>
        </div>

        <div className="mt-4 pt-3.5 border-t border-white/[0.07]">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-mono text-[10.5px] tracking-[0.04em] text-muted-foreground/85">
              {displayTech.join(' · ')}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-medium text-accent">
              Monograph
              <ArrowRight
                className="size-3 transition-transform duration-(--duration-fast) group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
                aria-hidden
              />
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}
