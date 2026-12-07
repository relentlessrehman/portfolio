import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Clock,
  Code2,
  FileText,
} from 'lucide-react'
import { content, projectBySlug, relatedProjects } from '#/content'
import { posts } from '#/features/writing/lib/posts'
import { seoHead } from '#/lib/seo/meta'
import { projectJsonLd } from '#/lib/seo/jsonld'
import { getTechIcon } from '#/lib/tech-icons'
import { JsonLd } from '#/components/shared/JsonLd'
import { Container } from '#/components/shared/Container'
import { Breadcrumbs } from '#/components/shared/Breadcrumbs'
import { StatusBadge } from '#/components/shared/StatusBadge'
import { ProjectCard } from '#/components/shared/ProjectCard'
import { Reveal } from '#/components/motion/Reveal'
import { ReadingProgress } from '#/components/shared/ReadingProgress'
import { Toc } from '#/components/shared/Toc'
import { ProjectMeta } from '#/features/projects/components/ProjectMeta'
import { ProjectStages } from '#/features/projects/components/ProjectStages'
import { ShareActions } from '#/features/projects/components/ShareActions'
import { Gallery } from '#/features/projects/components/Gallery'
import { ArchitectureView } from '#/features/projects/components/ArchitectureView'
import {
  ChallengeCards,
  LessonCards,
  RoadmapCards,
  TradeoffCards,
} from '#/features/projects/components/CaseStudyCards'
import {
  caseStudySections,
  formatDate,
  formatTimeline,
  readingTimeMinutes,
  wordCount,
} from '#/features/projects/lib/case-study'
import type { TocEntry } from '#/components/shared/Toc'
import type { CaseStudySection } from '#/features/projects/lib/case-study'
import type { Project } from '#/content/schemas/project'

const FLAGSHIP_HERO_VISUALS: Record<
  string,
  { src: string; alt: string; glow: string; isPhone?: boolean }
> = {
  stayza: {
    src: '/mockups/stayza-laptop.webp',
    alt: 'Stayza student accommodation web platform on laptop',
    glow: 'radial-gradient(circle at 50% 52%, rgba(224, 122, 71, 0.28), rgba(180, 83, 9, 0.08) 55%, transparent 75%)',
  },
  campusflow: {
    src: '/mockups/campusflow-phone.webp',
    alt: 'CampusFlow live class timetable app on smartphone',
    glow: 'radial-gradient(circle at 50% 52%, rgba(56, 189, 248, 0.25), rgba(14, 165, 233, 0.08) 55%, transparent 75%)',
    isPhone: true,
  },
  madad: {
    src: '/mockups/madad-laptop.webp',
    alt: 'Madad offline academic search engine on laptop',
    glow: 'radial-gradient(circle at 50% 52%, rgba(139, 92, 246, 0.26), rgba(99, 102, 241, 0.08) 55%, transparent 75%)',
  },
}

export const Route = createFileRoute('/projects/$slug')({
  loader: ({ params }) => {
    const project = projectBySlug(params.slug)
    if (!project) throw notFound()
    return { project }
  },
  head: ({ loaderData }) =>
    loaderData
      ? seoHead({
          title:
            loaderData.project.seo?.title ??
            `${loaderData.project.name}: ${loaderData.project.tagline}`,
          description:
            loaderData.project.seo?.description ?? loaderData.project.summary,
          path: `/projects/${loaderData.project.slug}`,
          image:
            loaderData.project.cover?.src ??
            `/og/projects/${loaderData.project.slug}.png`,
          imageAlt:
            loaderData.project.cover?.alt ??
            `${loaderData.project.name} — ${loaderData.project.tagline}`,
          type: 'article',
          publishedAt: loaderData.project.publishedAt,
          updatedAt:
            loaderData.project.updatedAt ?? loaderData.project.publishedAt,
          tags: [
            ...loaderData.project.techStack,
            ...loaderData.project.categories,
          ],
        })
      : {},
  component: ProjectDetail,
})

function ProjectDetail() {
  const { project } = Route.useLoaderData()
  const sections = caseStudySections(project)
  const related = relatedProjects(project.slug)
  const relatedArticles = posts.filter((post) =>
    post.relatedProjects.includes(project.slug),
  )
  const canonicalUrl = `${content.seo.url}/projects/${project.slug}`

  const currentIndex = content.projects.findIndex(
    (p) => p.slug === project.slug,
  )
  const prevProject =
    currentIndex > 0 ? content.projects[currentIndex - 1] : undefined
  const nextProject =
    currentIndex >= 0 && currentIndex < content.projects.length - 1
      ? content.projects[currentIndex + 1]
      : undefined
  const heroVisual = FLAGSHIP_HERO_VISUALS[project.slug]

  // A visual-only architecture (no prose section) still gets its own section
  const standaloneArchitecture =
    project.architecture &&
    !sections.some((section) => section.id === 'architecture')

  // TOC covers case-study sections plus the synthetic ones this page adds
  const tocEntries: Array<TocEntry> = [
    ...sections.map((section) => ({ id: section.id, title: section.title })),
    ...(standaloneArchitecture
      ? [{ id: 'architecture', title: 'Architecture' }]
      : []),
    ...(project.stages.length > 0
      ? [{ id: 'project-timeline', title: 'Timeline' }]
      : []),
    ...(project.gallery.length > 0
      ? [{ id: 'gallery', title: 'Gallery' }]
      : []),
  ]

  return (
    <>
      <ReadingProgress />
      <Container className="pt-5 pb-section-sm sm:pt-7">
        <div className="mb-5 print:hidden">
          <Breadcrumbs
            items={[
              { name: 'Home', path: '/' },
              { name: 'Projects', path: '/projects' },
              { name: project.name },
            ]}
          />
        </div>

        <JsonLd data={projectJsonLd(project)} />

        <header
          className={
            heroVisual
              ? 'grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]'
              : 'max-w-4xl'
          }
        >
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <StatusBadge status={project.status} />
              <span className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
                {project.role} · {formatTimeline(project.timeline)}
              </span>
            </div>

            <h1 className="font-display text-[clamp(2.5rem,5.5vw,4.35rem)] leading-[0.96] font-semibold tracking-[-0.042em] text-foreground">
              {project.name}.
            </h1>
            <p className="mt-4 max-w-2xl font-serif text-[clamp(1.25rem,2vw,1.65rem)] leading-snug text-foreground/85 italic">
              {project.tagline}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11.5px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 text-accent" aria-hidden />
                {readingTimeMinutes(project)} min read
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="size-3.5 text-accent" aria-hidden />
                {wordCount(project).toLocaleString()} words
              </span>
              {project.updatedAt ? (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="size-3.5 text-accent" aria-hidden />
                  Updated {formatDate(project.updatedAt)}
                </span>
              ) : null}
            </div>

            <div className="mt-7">
              <ShareActions project={project} url={canonicalUrl} />
            </div>
          </div>

          {heroVisual ? (
            <div className="relative flex items-center justify-center py-2">
              <div
                className="pointer-events-none absolute -inset-6"
                style={{ background: heroVisual.glow }}
                aria-hidden="true"
              />
              <img
                src={heroVisual.src}
                alt={heroVisual.alt}
                className={
                  heroVisual.isPhone
                    ? 'relative z-10 max-h-[360px] w-auto object-contain drop-shadow-[0_28px_48px_rgba(0,0,0,0.75)]'
                    : 'relative z-10 w-full max-w-[460px] object-contain drop-shadow-[0_28px_48px_rgba(0,0,0,0.75)]'
                }
              />
            </div>
          ) : null}
        </header>

        {project.metrics.length > 0 ? (
          <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-white/[0.1] py-5 sm:grid-cols-4">
            {project.metrics.map((metric) => (
              <div key={metric.label}>
                <dt className="font-mono text-[10.5px] tracking-[0.12em] text-muted-foreground uppercase">
                  {metric.label}
                </dt>
                <dd className="mt-1 font-display text-[clamp(1.35rem,2.1vw,1.85rem)] leading-tight font-semibold tracking-[-0.025em] text-foreground">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}

        <div className="mt-11 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18.5rem]">
          <div className="max-w-prose min-w-0">
            <div className="mb-10 lg:hidden">
              <ProjectMeta project={project} />
            </div>

            <p className="text-[1.0625rem] leading-[1.72] text-foreground/90">
              {project.summary}
            </p>

            <ul
              className="mt-6 flex flex-wrap gap-2 print:hidden"
              aria-label="Technologies used"
            >
              {project.techStack.map((tech) => {
                const iconEntry = getTechIcon(tech)
                const Icon = iconEntry?.icon ?? Code2
                return (
                  <li key={tech}>
                    <Link
                      to="/projects"
                      search={{ tech }}
                      className="inline-flex items-center gap-2 rounded-full border border-white/[0.11] bg-white/[0.03] px-3 py-1.5 font-mono text-[11.5px] text-foreground/85 transition-colors hover:border-accent/50 hover:text-foreground"
                    >
                      <Icon
                        className="size-3.5 shrink-0"
                        style={
                          iconEntry?.color
                            ? { color: iconEntry.color }
                            : undefined
                        }
                        aria-hidden
                      />
                      <span>{tech}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>

            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="mt-14 scroll-mt-24"
              >
                <h2 className="font-display text-title-2 font-semibold tracking-[-0.025em] text-foreground">
                  {section.title}
                </h2>
                <div className="mt-4">
                  <SectionBody section={section} project={project} />
                </div>
              </section>
            ))}

            {standaloneArchitecture && project.architecture ? (
              <section id="architecture" className="mt-14 scroll-mt-24">
                <h2 className="font-display text-title-2 font-semibold tracking-[-0.025em] text-foreground">
                  Architecture
                </h2>
                <ArchitectureView architecture={project.architecture} />
              </section>
            ) : null}

            {project.stages.length > 0 ? (
              <section id="project-timeline" className="mt-14 scroll-mt-24">
                <h2 className="mb-6 font-display text-title-2 font-semibold tracking-[-0.025em] text-foreground">
                  Timeline
                </h2>
                <ProjectStages stages={project.stages} />
              </section>
            ) : null}

            {project.gallery.length > 0 ? (
              <section id="gallery" className="mt-14 scroll-mt-24">
                <h2 className="mb-4 font-display text-title-2 font-semibold tracking-[-0.025em] text-foreground">
                  Gallery
                </h2>
                <Gallery images={project.gallery} title={project.name} />
              </section>
            ) : null}
          </div>

          <aside className="hidden lg:block">
            <div className="space-y-8 lg:sticky lg:top-24">
              <ProjectMeta project={project} />
              <div className="print:hidden">
                <Toc entries={tocEntries} />
              </div>
            </div>
          </aside>
        </div>

        {/* Case Study Continuity Navigation */}
        <nav
          aria-label="Case study pagination"
          className="mt-16 grid gap-4 border-t border-hairline pt-8 sm:grid-cols-3 sm:items-center print:hidden"
        >
          <div>
            {prevProject ? (
              <Link
                to="/projects/$slug"
                params={{ slug: prevProject.slug }}
                className="group inline-flex flex-col gap-1 text-left"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.12em] text-subtle-foreground uppercase transition-colors group-hover:text-accent">
                  <ArrowLeft className="size-3" aria-hidden />
                  Previous
                </span>
                <span className="font-display text-body font-medium text-foreground transition-colors group-hover:text-accent">
                  {prevProject.name}
                </span>
              </Link>
            ) : null}
          </div>

          <div className="sm:text-center">
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase transition-colors hover:border-border-strong hover:text-foreground"
            >
              All case studies
            </Link>
          </div>

          <div className="sm:text-right">
            {nextProject ? (
              <Link
                to="/projects/$slug"
                params={{ slug: nextProject.slug }}
                className="group inline-flex flex-col gap-1 sm:items-end"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.12em] text-subtle-foreground uppercase transition-colors group-hover:text-accent">
                  Next
                  <ArrowRight className="size-3" aria-hidden />
                </span>
                <span className="font-display text-body font-medium text-foreground transition-colors group-hover:text-accent">
                  {nextProject.name}
                </span>
              </Link>
            ) : null}
          </div>
        </nav>

        {relatedArticles.length > 0 ? (
          <section className="mt-12 border-t border-hairline pt-12 print:hidden">
            <h2 className="mb-6 font-display text-title-2 font-semibold tracking-[-0.025em] text-foreground">
              Related writing
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {relatedArticles.map((article) => (
                <Link
                  key={article.slug}
                  to="/writing/$slug"
                  params={{ slug: article.slug }}
                  className="group block rounded-2xl border border-border bg-[#0c101d]/75 p-5 transition-colors hover:border-accent"
                >
                  <h3 className="font-display text-body font-semibold text-foreground transition-colors group-hover:text-accent">
                    {article.title}
                  </h3>
                  <p className="mt-2 text-small text-muted-foreground">
                    {article.description}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {related.length > 0 ? (
          <section className="mt-12 border-t border-hairline pt-12 print:hidden">
            <h2 className="mb-6 font-display text-title-2 font-semibold tracking-[-0.025em] text-foreground">
              Further reading
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {related.map((relatedProject, index) => (
                <Reveal key={relatedProject.slug} delay={index * 0.06}>
                  <ProjectCard project={relatedProject} />
                </Reveal>
              ))}
            </div>
          </section>
        ) : null}
      </Container>
    </>
  )
}

/** Picks the renderer for a section based on its typed body. */
function SectionBody({
  section,
  project,
}: {
  section: CaseStudySection
  project: Project
}) {
  const { body } = section
  switch (body.kind) {
    case 'paragraphs':
      return (
        <div className="space-y-4 text-body text-muted-foreground">
          {body.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
          {section.id === 'architecture' && project.architecture ? (
            <ArchitectureView architecture={project.architecture} />
          ) : null}
        </div>
      )
    case 'challenges':
      return <ChallengeCards items={body.items} />
    case 'tradeoffs':
      return <TradeoffCards items={body.items} />
    case 'lessons':
      return <LessonCards items={body.items} />
    case 'roadmap':
      return <RoadmapCards items={body.items} />
  }
}
