import { Link, createFileRoute } from '@tanstack/react-router'
import { FolderGit2 } from 'lucide-react'
import { z } from 'zod'
import { allProjectTechnologies, content } from '#/content'
import { projectStatusSchema } from '#/content/schemas/project'
import { seoHead } from '#/lib/seo/meta'
import { collectionPageJsonLd } from '#/lib/seo/jsonld'
import { cn } from '#/lib/utils'
import { JsonLd } from '#/components/shared/JsonLd'
import { Breadcrumbs } from '#/components/shared/Breadcrumbs'
import { Container } from '#/components/shared/Container'
import { SectionHeader } from '#/components/shared/SectionHeader'
import { ProjectCard } from '#/components/shared/ProjectCard'
import { Reveal } from '#/components/motion/Reveal'
import { AnimatedFolder } from '#/components/ui/3d-folder'
import { PROJECT_FOLDER_GROUPS } from '#/features/projects/config/projectFolders'

const searchSchema = z.object({
  tech: z.string().optional().catch(undefined),
  status: projectStatusSchema.optional().catch(undefined),
})

export const Route = createFileRoute('/projects/')({
  validateSearch: searchSchema,
  head: ({ match }) =>
    seoHead({
      title: 'Projects & Engineering Case Studies',
      description:
        'Engineering case studies by Abdul Rehman: Stayza, CampusFlow, Madad, DukaanOS, SnapType, and LimitTrack — documented from problem to production.',
      path: '/projects',
      robots:
        match.search.tech || match.search.status
          ? 'noindex, follow'
          : undefined,
    }),
  component: ProjectsIndex,
})

const activeStatuses = [
  ...new Set(content.projects.map((project) => project.status)),
]

function ProjectsIndex() {
  const { tech, status } = Route.useSearch()

  const filtered = content.projects.filter(
    (project) =>
      (!tech || project.techStack.includes(tech)) &&
      (!status || project.status === status),
  )

  return (
    <Container className="py-section-sm">
      <div className="mb-8 print:hidden">
        <Breadcrumbs
          items={[{ name: 'Home', path: '/' }, { name: 'Projects' }]}
        />
      </div>
      <JsonLd
        data={collectionPageJsonLd({
          path: '/projects',
          name: 'Engineering Case Studies — Abdul Rehman',
          description:
            'Software engineering case studies by Abdul Rehman covering web platforms, mobile apps, search engines, and developer tooling.',
          items: content.projects.map((p) => ({
            name: p.name,
            url: `/projects/${p.slug}`,
            description: p.summary,
          })),
        })}
      />
      <SectionHeader
        as="h1"
        eyebrow="Projects"
        title="Engineering case studies"
        description="Not feature lists. Each project documents the problem, architecture, tradeoffs, and lessons from shipping to real users."
      />

      <section className="mb-14" aria-labelledby="domain-folders-heading">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="domain-folders-heading"
            className="font-display text-title-2 font-semibold tracking-[-0.025em] text-foreground"
          >
            By domain
          </h2>
          <span className="font-mono text-[11px] text-subtle-foreground uppercase">
            Hover or tap any folder
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 pt-4 pb-2 sm:grid-cols-2 lg:grid-cols-4">
          {PROJECT_FOLDER_GROUPS.map((folder) => (
            <AnimatedFolder key={folder.id} folder={folder} />
          ))}
        </div>
      </section>

      <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-hairline py-3.5 font-mono text-[11.5px] text-subtle-foreground uppercase">
        <span>
          Showing <strong className="text-foreground">{filtered.length}</strong>{' '}
          of{' '}
          <strong className="text-foreground">{content.projects.length}</strong>{' '}
          projects
        </span>
        {tech || status ? (
          <Link to="/projects" className="text-accent hover:underline">
            Reset filters
          </Link>
        ) : null}
      </div>

      {allProjectTechnologies.length > 1 || activeStatuses.length > 1 ? (
        <div className="mb-10 space-y-3">
          <FilterRow
            label="Technology"
            options={allProjectTechnologies}
            active={tech}
            makeSearch={(value) => ({ tech: value, status })}
          />
          {activeStatuses.length > 1 ? (
            <FilterRow
              label="Status"
              options={activeStatuses}
              active={status}
              makeSearch={(value) => ({
                tech,
                status: value,
              })}
            />
          ) : null}
        </div>
      ) : null}

      {filtered.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((project, index) => (
            <Reveal key={project.slug} delay={Math.min(index * 0.05, 0.25)}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-[#0c101d]/75 py-20 text-center">
          <FolderGit2
            className="mb-4 size-10 text-muted-foreground opacity-50"
            aria-hidden
          />
          <p className="text-body-lg font-medium text-foreground">
            No projects found
          </p>
          <p className="mt-1 text-small text-muted-foreground">
            There are no case studies matching your selected filters.
          </p>
          <Link
            to="/projects"
            className="mt-6 rounded-xl bg-accent px-4 py-2 font-mono text-[12px] font-medium text-accent-foreground transition-opacity hover:opacity-90"
          >
            Clear filters
          </Link>
        </div>
      )}
    </Container>
  )
}

interface FilterRowProps {
  label: string
  options: Array<string>
  active: string | undefined
  makeSearch: (value: string | undefined) => Record<string, string | undefined>
}

function FilterRow({ label, options, active, makeSearch }: FilterRowProps) {
  return (
    <div className="scrollbar-hide flex w-full items-center gap-2 overflow-x-auto pb-2 md:flex-wrap md:overflow-visible md:pb-0">
      <span className="mr-1 shrink-0 font-mono text-[11px] tracking-[0.12em] text-subtle-foreground uppercase">
        {label}
      </span>
      {options.map((option) => {
        const isActive = active === option
        return (
          <Link
            key={option}
            to="/projects"
            search={makeSearch(isActive ? undefined : option)}
            className={cn(
              'shrink-0 rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors duration-(--duration-fast)',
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
  )
}
