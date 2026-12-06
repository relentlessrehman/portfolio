import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import {
  ArrowUpRight,
  Database,
  FolderGit2,
  LayoutGrid,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react'
import { z } from 'zod'
import { allProjectTechnologies, content } from '#/content'
import { projectStatusSchema } from '#/content/schemas/project'
import { seoHead } from '#/lib/seo/meta'
import { collectionPageJsonLd } from '#/lib/seo/jsonld'
import { cn } from '#/lib/utils'
import { JsonLd } from '#/components/shared/JsonLd'
import { Breadcrumbs } from '#/components/shared/Breadcrumbs'
import { Container } from '#/components/shared/Container'
import { ProjectCard } from '#/components/shared/ProjectCard'
import { Reveal } from '#/components/motion/Reveal'
import type { ComponentType } from 'react'
import type { Project, ProjectStatus } from '#/content/schemas/project'

const domainSchema = z.enum([
  'all',
  'flagship',
  'ai-fintech',
  'security-tools',
  'systems-native',
])

type DomainKey = z.infer<typeof domainSchema>

const searchSchema = z.object({
  domain: domainSchema.optional().catch(undefined),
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
        match.search.tech || match.search.status || match.search.domain
          ? 'noindex, follow'
          : undefined,
    }),
  component: ProjectsIndex,
})

const DOMAIN_GROUPS: Record<Exclude<DomainKey, 'all'>, ReadonlyArray<string>> = {
  flagship: ['stayza', 'campusflow', 'madad'],
  'ai-fintech': ['dukaanos', 'raabta-ai', 'jarvis-os'],
  'security-tools': ['password-security-lab', 'limittrack', 'snaptype'],
  'systems-native': [
    'course-files-organizer',
    'fractal-lab',
    'carrent',
    'crime-management-system',
    'smartgo',
  ],
}

const DOMAIN_TABS: Array<{ key: DomainKey; label: string; count: number }> = [
  { key: 'all', label: 'All Work', count: content.projects.length },
  {
    key: 'flagship',
    label: 'Flagship',
    count: DOMAIN_GROUPS.flagship.length,
  },
  {
    key: 'ai-fintech',
    label: 'AI & FinTech',
    count: DOMAIN_GROUPS['ai-fintech'].length,
  },
  {
    key: 'security-tools',
    label: 'Security & Tools',
    count: DOMAIN_GROUPS['security-tools'].length,
  },
  {
    key: 'systems-native',
    label: 'Systems & Native',
    count: DOMAIN_GROUPS['systems-native'].length,
  },
]

const STATUS_LABELS: Record<ProjectStatus, string> = {
  idea: 'Idea',
  planning: 'Planning',
  building: 'Building',
  testing: 'Testing',
  production: 'In production',
  maintained: 'Maintained',
  archived: 'Archived',
}

const activeStatuses = [
  ...new Set(content.projects.map((project) => project.status)),
]

const FLAGSHIP_SLUGS = new Set(DOMAIN_GROUPS.flagship)

interface FlagshipMetricItem {
  value?: string
  label: string
  icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
}

interface FlagshipPreset {
  accent: string
  borderClass: string
  glowStyle: string
  statusLabel: string
  statusDotClass: string
  serifSubtitle: string
  summary: string
  mockupSrc: string
  mockupAlt: string
  deviceKind: 'laptop' | 'phone'
  metrics: ReadonlyArray<FlagshipMetricItem>
  footerStack: string
}

const FLAGSHIP_PRESETS: Record<string, FlagshipPreset> = {
  stayza: {
    accent: '#e07a47',
    borderClass:
      'border-[#e07a47]/30 hover:border-[#e07a47]/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_60px_-28px_rgba(224,122,71,0.35)]',
    glowStyle:
      'radial-gradient(88% 58% at 72% 64%, rgba(224, 122, 71, 0.36) 0%, rgba(180, 83, 9, 0.14) 52%, transparent 78%)',
    statusLabel: 'IN PRODUCTION',
    statusDotClass: 'bg-emerald-400',
    serifSubtitle: 'Making student housing more trustworthy.',
    summary:
      'A student accommodation marketplace connecting students across Pakistan with verified property owners, transparent availability, and commission-free discovery.',
    mockupSrc: '/mockups/stayza-laptop.webp',
    mockupAlt: 'Stayza student accommodation web platform on laptop',
    deviceKind: 'laptop',
    metrics: [
      { value: '8', label: 'Cities' },
      { value: '260', label: 'Campuses' },
      { value: '3', label: 'Verification tiers' },
    ],
    footerStack: 'TypeScript · React · Supabase',
  },
  campusflow: {
    accent: '#38bdf8',
    borderClass:
      'border-[#38bdf8]/28 hover:border-[#38bdf8]/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_60px_-28px_rgba(56,189,248,0.3)]',
    glowStyle:
      'radial-gradient(88% 60% at 74% 64%, rgba(56, 189, 248, 0.30) 0%, rgba(14, 165, 233, 0.12) 52%, transparent 78%)',
    statusLabel: 'BETA v1.0',
    statusDotClass: 'bg-amber-400',
    serifSubtitle: 'Know what’s happening now, and where to go next.',
    summary:
      'An offline-first Android companion that transforms university timetables into live class updates, countdowns, and actionable daily schedules.',
    mockupSrc: '/mockups/campusflow-phone.webp',
    mockupAlt: 'CampusFlow live class timetable app on smartphone',
    deviceKind: 'phone',
    metrics: [
      { icon: WifiOff, label: 'Offline-first' },
      { icon: LayoutGrid, label: 'Home widget' },
      { icon: Smartphone, label: 'Android' },
    ],
    footerStack: 'TypeScript · Expo · Kotlin',
  },
  madad: {
    accent: '#a78bfa',
    borderClass:
      'border-[#a78bfa]/28 hover:border-[#a78bfa]/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_60px_-28px_rgba(139,92,246,0.32)]',
    glowStyle:
      'radial-gradient(88% 58% at 70% 62%, rgba(139, 92, 246, 0.32) 0%, rgba(99, 102, 241, 0.14) 52%, transparent 78%)',
    statusLabel: 'BUILDING',
    statusDotClass: 'bg-violet-400',
    serifSubtitle: 'Your entire semester. One search.',
    summary:
      'A local-first academic search engine combining keyword and semantic retrieval to make thousands of lecture slides, documents, and scanned notes searchable without cloud uploads.',
    mockupSrc: '/mockups/madad-laptop.webp',
    mockupAlt: 'Madad offline academic search engine on laptop',
    deviceKind: 'laptop',
    metrics: [
      { value: '~39,000', label: 'Documents' },
      { value: '11', label: 'Courses' },
      { icon: Database, label: 'Offline & local' },
    ],
    footerStack: 'Python · C++ · BM25',
  },
}

function ProjectsIndex() {
  const { domain = 'all', tech, status } = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })

  const hasFilters = domain !== 'all' || Boolean(tech) || Boolean(status)

  const filtered = content.projects.filter((project) => {
    const matchesDomain =
      domain === 'all' || DOMAIN_GROUPS[domain].includes(project.slug)
    const matchesTech = !tech || project.techStack.includes(tech)
    const matchesStatus = !status || project.status === status
    return matchesDomain && matchesTech && matchesStatus
  })

  const flagshipProjects = DOMAIN_GROUPS.flagship
    .map((slug) => content.projects.find((p) => p.slug === slug))
    .filter((p): p is Project => p !== undefined)

  const archiveProjects = content.projects.filter(
    (p) => !FLAGSHIP_SLUGS.has(p.slug),
  )

  function updateSearch(next: {
    domain?: DomainKey
    tech?: string
    status?: ProjectStatus
  }) {
    const merged = {
      domain:
        next.domain !== undefined
          ? next.domain === 'all'
            ? undefined
            : next.domain
          : domain === 'all'
            ? undefined
            : domain,
      tech: 'tech' in next ? next.tech : tech,
      status: 'status' in next ? next.status : status,
    }
    void navigate({ search: merged })
  }

  return (
    <Container className="max-w-[78rem] pt-5 pb-section-sm sm:pt-7">
      <div className="mb-4 print:hidden">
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

      {!hasFilters ? (
        <div className="space-y-16">
          {/* 01 / SELECTED WORK */}
          <section aria-labelledby="selected-work-heading">
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#e07a47] uppercase">
              01 / Selected Work
            </p>

            <header className="mt-3 mb-9 grid gap-5 lg:grid-cols-[auto_1fr_auto] lg:items-center lg:gap-8">
              <h1
                id="selected-work-heading"
                className="font-display text-[clamp(2.2rem,3.8vw,3.15rem)] leading-[0.98] font-semibold tracking-[-0.042em] text-foreground"
              >
                Things I’ve built.
              </h1>

              <p className="max-w-[38ch] text-[14.5px] leading-[1.58] text-muted-foreground lg:border-l lg:border-white/[0.1] lg:pl-7">
                Products, systems and independent engineering across real-world
                problems.
              </p>

              <span className="font-mono text-[11px] tracking-[0.14em] text-subtle-foreground uppercase">
                0{flagshipProjects.length} Featured
              </span>
            </header>

            <div className="grid gap-5 lg:grid-cols-3">
              {flagshipProjects.map((project, index) => (
                <Reveal key={project.slug} delay={index * 0.06}>
                  <FlagshipMockupCard project={project} />
                </Reveal>
              ))}
            </div>
          </section>

          {/* Filter & Archive Section */}
          <section aria-labelledby="archive-heading">
            <div className="mb-8 space-y-4 border-y border-hairline py-4">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-4">
                  <h2
                    id="archive-heading"
                    className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase"
                  >
                    02 / Complete Index
                  </h2>

                  <nav
                    aria-label="Filter projects by domain"
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    {DOMAIN_TABS.map((tab) => {
                      const active = domain === tab.key
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => updateSearch({ domain: tab.key })}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] transition-colors duration-(--duration-fast)',
                            active
                              ? 'border-[#e07a47]/45 bg-[#e07a47]/12 font-medium text-foreground'
                              : 'border-transparent bg-transparent text-muted-foreground hover:border-border hover:text-foreground',
                          )}
                        >
                          <span>{tab.label}</span>
                          <span
                            className={cn(
                              'font-mono text-[10px]',
                              active
                                ? 'text-[#e07a47]'
                                : 'text-subtle-foreground',
                            )}
                          >
                            {tab.count}
                          </span>
                        </button>
                      )
                    })}
                  </nav>
                </div>

                <FilterDropdowns
                  tech={tech}
                  status={status}
                  hasFilters={hasFilters}
                  onTechChange={(val) => updateSearch({ tech: val })}
                  onStatusChange={(val) => updateSearch({ status: val })}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {archiveProjects.map((project, index) => (
                <Reveal key={project.slug} delay={Math.min(index * 0.035, 0.18)}>
                  <ProjectCard project={project} />
                </Reveal>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div>
          <p className="font-mono text-[11px] tracking-[0.16em] text-[#e07a47] uppercase">
            01 / Filtered Archive
          </p>
          <header className="mt-3 mb-8 grid gap-4 lg:grid-cols-[auto_1fr_auto] lg:items-center lg:gap-8">
            <h1 className="font-display text-[clamp(2.2rem,3.8vw,3.15rem)] leading-[0.98] font-semibold tracking-[-0.042em] text-foreground">
              Things I’ve built.
            </h1>
            <p className="max-w-[38ch] text-[14.5px] leading-[1.58] text-muted-foreground lg:border-l lg:border-white/[0.1] lg:pl-7">
              Showing{' '}
              <strong className="text-foreground">{filtered.length}</strong> of{' '}
              <strong className="text-foreground">
                {content.projects.length}
              </strong>{' '}
              case studies matching your selection.
            </p>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-[#e07a47] uppercase hover:underline"
            >
              <X className="size-3.5" aria-hidden />
              Reset filters
            </Link>
          </header>

          <div className="mb-8 space-y-4 border-y border-hairline py-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <nav
                aria-label="Filter projects by domain"
                className="flex flex-wrap items-center gap-1.5"
              >
                {DOMAIN_TABS.map((tab) => {
                  const active = domain === tab.key
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => updateSearch({ domain: tab.key })}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] transition-colors duration-(--duration-fast)',
                        active
                          ? 'border-[#e07a47]/45 bg-[#e07a47]/12 font-medium text-foreground'
                          : 'border-transparent bg-transparent text-muted-foreground hover:border-border hover:text-foreground',
                      )}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={cn(
                          'font-mono text-[10px]',
                          active ? 'text-[#e07a47]' : 'text-subtle-foreground',
                        )}
                      >
                        {tab.count}
                      </span>
                    </button>
                  )
                })}
              </nav>

              <FilterDropdowns
                tech={tech}
                status={status}
                hasFilters={hasFilters}
                onTechChange={(val) => updateSearch({ tech: val })}
                onStatusChange={(val) => updateSearch({ status: val })}
              />
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((project, index) => (
                <Reveal key={project.slug} delay={Math.min(index * 0.035, 0.18)}>
                  <ProjectCard project={project} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-hairline bg-[#0a0e1a]/80 py-20 text-center">
              <FolderGit2
                className="mb-4 size-10 text-muted-foreground opacity-50"
                aria-hidden
              />
              <p className="text-body-lg font-medium text-foreground">
                No matching case studies
              </p>
              <p className="mt-1 text-small text-muted-foreground">
                Adjust or clear your active filters to view the full archive.
              </p>
              <Link
                to="/projects"
                className="mt-6 rounded-full bg-foreground px-5 py-2.5 font-mono text-[11.5px] font-medium text-background transition-opacity hover:opacity-90"
              >
                Reset filters
              </Link>
            </div>
          )}
        </div>
      )}
    </Container>
  )
}

function FilterDropdowns({
  tech,
  status,
  hasFilters,
  onTechChange,
  onStatusChange,
}: {
  tech: string | undefined
  status: ProjectStatus | undefined
  hasFilters: boolean
  onTechChange: (value: string | undefined) => void
  onStatusChange: (value: ProjectStatus | undefined) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <label className="sr-only" htmlFor="filter-tech">
        Filter by technology
      </label>
      <select
        id="filter-tech"
        value={tech ?? ''}
        onChange={(e) => onTechChange(e.target.value || undefined)}
        className="h-9 rounded-full border border-border bg-[#0a0e1a] px-3.5 pr-8 font-mono text-[11.5px] text-foreground transition-colors outline-none hover:border-border-strong focus:border-[#e07a47]"
      >
        <option value="">All technologies</option>
        {allProjectTechnologies.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <label className="sr-only" htmlFor="filter-status">
        Filter by status
      </label>
      <select
        id="filter-status"
        value={status ?? ''}
        onChange={(e) =>
          onStatusChange((e.target.value || undefined) as ProjectStatus | undefined)
        }
        className="h-9 rounded-full border border-border bg-[#0a0e1a] px-3.5 pr-8 font-mono text-[11.5px] text-foreground transition-colors outline-none hover:border-border-strong focus:border-[#e07a47]"
      >
        <option value="">All statuses</option>
        {activeStatuses.map((st) => (
          <option key={st} value={st}>
            {STATUS_LABELS[st]}
          </option>
        ))}
      </select>

      {hasFilters ? (
        <Link
          to="/projects"
          className="inline-flex h-9 items-center gap-1 rounded-full border border-border px-3 font-mono text-[11px] text-[#e07a47] transition-colors hover:border-[#e07a47]"
        >
          <X className="size-3" aria-hidden />
          Clear
        </Link>
      ) : null}
    </div>
  )
}

function FlagshipMockupCard({ project }: { project: Project }) {
  const preset = FLAGSHIP_PRESETS[project.slug]
  if (!preset) return <ProjectCard project={project} />

  const isPhone = preset.deviceKind === 'phone'

  return (
    <Link
      to="/projects/$slug"
      params={{ slug: project.slug }}
      className="group block h-full"
    >
      <article
        className={cn(
          'relative flex h-full flex-col justify-between overflow-hidden rounded-[20px] border bg-[#090b12] transition-[border-color,transform,box-shadow] duration-(--duration-base) group-hover:-translate-y-1 motion-reduce:group-hover:translate-y-0',
          preset.borderClass,
        )}
      >
        {/* Signature product radial ambience */}
        <div
          className="pointer-events-none absolute inset-0 opacity-90 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: preset.glowStyle }}
          aria-hidden="true"
        />

        {/* Upper editorial content + hardware stage */}
        <div className="relative z-10 flex flex-1 flex-col px-6 pt-6">
          {/* Role & Status */}
          <div className="flex items-center justify-between gap-2">
            <span
              className="font-mono text-[10.5px] font-medium tracking-[0.14em] uppercase"
              style={{ color: preset.accent }}
            >
              {project.role}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#0c101d]/80 px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.06em] text-foreground/90 uppercase backdrop-blur-sm">
              <span
                className={cn('size-1.5 rounded-full', preset.statusDotClass)}
                aria-hidden
              />
              {preset.statusLabel}
            </span>
          </div>

          {/* Product Name & Serif Tagline */}
          <h2 className="mt-4 font-display text-[clamp(1.75rem,2.4vw,2.1rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-white">
            {project.name}.
          </h2>
          <p className="mt-1.5 font-serif text-[1.125rem] leading-[1.28] text-foreground/90 italic">
            {preset.serifSubtitle}
          </p>

          {/* Description + Device Mockup Composition */}
          {isPhone ? (
            <div className="relative mt-4 flex flex-1 flex-col justify-between">
              <p className="relative z-10 max-w-[60%] text-[13px] leading-[1.58] text-muted-foreground max-sm:max-w-full">
                {preset.summary}
              </p>

              <div className="relative mt-4 min-h-[195px] sm:mt-0 sm:min-h-[215px]">
                <img
                  src={preset.mockupSrc}
                  alt={preset.mockupAlt}
                  loading="eager"
                  className="pointer-events-none mx-auto h-[230px] w-auto object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.85)] transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.03] sm:absolute sm:right-[-10px] sm:-bottom-4 sm:h-[268px] motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:scale-100"
                />
              </div>
              <div
                className="pointer-events-none absolute inset-x-[-24px] bottom-0 z-10 h-14 bg-gradient-to-t from-[#090b12] via-[#090b12]/65 to-transparent"
                aria-hidden="true"
              />
            </div>
          ) : (
            <div className="relative mt-3.5 flex flex-1 flex-col justify-between">
              <p className="relative z-10 text-[13px] leading-[1.58] text-muted-foreground">
                {preset.summary}
              </p>

              <div className="relative mt-5 h-[180px] sm:h-[196px]">
                <img
                  src={preset.mockupSrc}
                  alt={preset.mockupAlt}
                  loading="eager"
                  className="pointer-events-none absolute -right-7 -bottom-3 w-[108%] max-w-none -rotate-[2.5deg] object-contain drop-shadow-[0_26px_42px_rgba(0,0,0,0.85)] transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.02] motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:scale-100"
                />
              </div>
              <div
                className="pointer-events-none absolute inset-x-[-24px] bottom-0 z-10 h-14 bg-gradient-to-t from-[#090b12] via-[#090b12]/70 to-transparent"
                aria-hidden="true"
              />
            </div>
          )}
        </div>

        {/* Lower Telemetry & Footer Strip */}
        <div className="relative z-20 border-t border-white/[0.08] bg-[#090b12]/95 px-5 pt-4 pb-5 sm:px-6">
          <dl className="grid min-h-[46px] grid-cols-3 divide-x divide-white/[0.08]">
            {preset.metrics.map((item, idx) => {
              const Icon = item.icon
              return (
                <div
                  key={item.label}
                  className={cn(
                    'flex flex-col justify-between',
                    idx === 0 ? 'pr-3' : idx === 1 ? 'px-3' : 'pl-3',
                  )}
                >
                  {Icon ? (
                    <Icon
                      className="mb-1.5 size-4 text-foreground/85"
                      aria-hidden
                    />
                  ) : (
                    <dd className="font-display text-[1.45rem] leading-none font-semibold tracking-[-0.03em] text-white">
                      {item.value}
                    </dd>
                  )}
                  <dt className="mt-1 text-[11.5px] leading-tight text-muted-foreground">
                    {item.label}
                  </dt>
                </div>
              )
            })}
          </dl>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-white/[0.07] pt-3.5">
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[12.5px] font-medium text-white transition-colors group-hover:text-accent">
              Explore case study
              <ArrowUpRight
                className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
            </span>
            <span className="font-mono text-[10.5px] text-subtle-foreground">
              {preset.footerStack}
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}
