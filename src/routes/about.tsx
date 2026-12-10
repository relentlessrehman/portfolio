import { Link, createFileRoute } from '@tanstack/react-router'
import { Check } from 'lucide-react'
import { content } from '#/content'
import { seoHead } from '#/lib/seo/meta'
import { aboutPageJsonLd } from '#/lib/seo/jsonld'
import { JsonLd } from '#/components/shared/JsonLd'
import { Breadcrumbs } from '#/components/shared/Breadcrumbs'
import { Container } from '#/components/shared/Container'
import { SectionHeader } from '#/components/shared/SectionHeader'
import { Reveal } from '#/components/motion/Reveal'
import { TechBadge } from '#/components/shared/TechBadge'

export const Route = createFileRoute('/about')({
  head: () =>
    seoHead({
      title: 'About: Founder & CEO of Stayza, NUST Engineer',
      description:
        'Abdul Rehman is the Founder & CEO of Stayza (stayza.pk) and a BS Computer Science student at NUST SEECS in Islamabad building full-stack platforms and systems software.',
      path: '/about',
      type: 'profile',
    }),
  component: AboutPage,
})

const CAPABILITIES = [
  {
    title: 'Full-Stack Web',
    detail:
      'React 19, strict TypeScript, TanStack Start SSR, Next.js, Tailwind CSS, and SEO/content-as-data pipelines.',
  },
  {
    title: 'Systems & Search',
    detail:
      'Custom C++ data structures (BM25, HNSW, LSH, FNV-1a, tries, heaps), Python NLP/OCR ingestion, and local-first tools.',
  },
  {
    title: 'Mobile & Offline',
    detail:
      'React Native, Expo, native Kotlin home-screen widgets, SQLite offline-first storage, and IndexedDB sync queues.',
  },
  {
    title: 'Data & Security',
    detail:
      'PostgreSQL, PostGIS geospatial queries, Supabase Row-Level Security, Web Crypto API, and SHA-256 hash-chained ledgers.',
  },
] as const

function AboutPage() {
  const { profile } = content

  return (
    <Container className="py-section-sm">
      <div className="mb-8 print:hidden">
        <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'About' }]} />
      </div>
      <JsonLd data={aboutPageJsonLd()} />
      <SectionHeader
        as="h1"
        eyebrow="About"
        title="Who I am & what I build"
        description={profile.role}
      />

      <div className="grid gap-12 lg:grid-cols-[1fr_22rem]">
        <Reveal>
          <div className="max-w-prose space-y-5 text-body-lg text-muted-foreground">
            {profile.about.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>

          <section className="mt-10">
            <h2 className="mb-4 font-mono text-[11px] tracking-[0.14em] text-accent uppercase">
              What I can build
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {CAPABILITIES.map((cap) => (
                <div
                  key={cap.title}
                  className="rounded-2xl border border-border bg-[#0c101d]/75 p-5"
                >
                  <h3 className="font-display text-body font-semibold text-foreground">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-small text-muted-foreground">
                    {cap.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-10 rounded-2xl border border-border bg-[#0c101d]/75 p-6">
            <h2 className="font-mono text-[11px] tracking-[0.14em] text-accent uppercase">
              Founder &amp; CEO at Stayza
            </h2>
            <p className="mt-3 text-body-lg text-muted-foreground">
              In April 2026, I founded{' '}
              <a
                href="https://www.stayza.pk"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline"
              >
                Stayza
              </a>{' '}
              (stayza.pk), a verified, commission-free student accommodation
              marketplace operating across 8 Pakistani cities and 260 university
              campuses. As CEO, I lead product architecture, PostgreSQL/PostGIS
              engineering, two-tier property verification (Video Verified and
              Stayza Inspected), and a 10-person intern team across engineering,
              QA, and growth.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[12px]">
              <Link
                to="/projects/$slug"
                params={{ slug: 'stayza' }}
                className="text-accent hover:underline"
              >
                Stayza case study →
              </Link>
              <Link
                to="/writing/$slug"
                params={{ slug: 'building-stayza' }}
                className="text-accent hover:underline"
              >
                Building Stayza essay →
              </Link>
              <a
                href="https://www.stayza.pk/about"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline"
              >
                About Stayza ↗
              </a>
              <a
                href="https://www.stayza.pk/founder"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline"
              >
                Founder profile on Stayza ↗
              </a>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-border bg-[#0c101d]/75 p-6">
            <h2 className="font-mono text-[11px] tracking-[0.14em] text-accent uppercase">
              Mission
            </h2>
            <p className="mt-3 font-display text-title-3 text-foreground">
              {profile.mission}
            </p>
          </div>

          <div className="mt-10">
            <h2 className="mb-3 font-mono text-[11px] tracking-[0.14em] text-subtle-foreground uppercase">
              Engineering principles
            </h2>
            <ul className="space-y-2.5">
              {profile.values.map((value) => (
                <li
                  key={value}
                  className="flex items-start gap-2.5 text-body-lg text-muted-foreground"
                >
                  <Check
                    className="mt-1 size-4 shrink-0 text-accent"
                    aria-hidden
                  />
                  {value}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="space-y-8">
            {profile.portrait ? (
              <div className="mx-auto max-w-xs md:max-w-sm lg:max-w-none">
                <img
                  src={profile.portrait.src}
                  alt={profile.portrait.alt}
                  width={profile.portrait.width}
                  height={profile.portrait.height}
                  className="w-full rounded-2xl border border-border object-cover"
                  loading="lazy"
                />
              </div>
            ) : null}

            <FactList title="Core domains" items={profile.interests} />

            <div>
              <h2 className="mb-3 font-mono text-[11px] tracking-[0.14em] text-subtle-foreground uppercase">
                Spoken languages
              </h2>
              <ul className="flex flex-wrap gap-2">
                {profile.spokenLanguages.map((lang) => (
                  <li key={lang.name}>
                    <TechBadge name={lang.name} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-border bg-[#0c101d]/75 p-5">
              <h2 className="font-mono text-[11px] tracking-[0.14em] text-accent uppercase">
                Availability
              </h2>
              <p className="mt-2 text-body font-medium text-foreground">
                {profile.availability.label}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to="/contact"
                  className="rounded-lg bg-accent px-3.5 py-2 font-mono text-[11.5px] font-medium text-accent-foreground transition-opacity hover:opacity-90"
                >
                  Get in touch
                </Link>
                <Link
                  to="/resume"
                  className="rounded-lg border border-border px-3.5 py-2 font-mono text-[11.5px] text-foreground transition-colors hover:border-accent"
                >
                  Résumé ↗
                </Link>
              </div>
            </div>

            <div>
              <h2 className="mb-3 font-mono text-[11px] tracking-[0.14em] text-subtle-foreground uppercase">
                Explore further
              </h2>
              <ul className="space-y-2 font-mono text-[12px]">
                <li>
                  <Link to="/projects" className="text-accent hover:underline">
                    Projects &amp; case studies →
                  </Link>
                </li>
                <li>
                  <Link
                    to="/experience"
                    className="text-accent hover:underline"
                  >
                    Experience &amp; leadership →
                  </Link>
                </li>
                <li>
                  <Link to="/education" className="text-accent hover:underline">
                    Education (NUST SEECS) →
                  </Link>
                </li>
                <li>
                  <Link to="/skills" className="text-accent hover:underline">
                    Technical skills inventory →
                  </Link>
                </li>
                <li>
                  <Link
                    to="/achievements"
                    className="text-accent hover:underline"
                  >
                    Milestones &amp; recognition →
                  </Link>
                </li>
                <li>
                  <Link to="/writing" className="text-accent hover:underline">
                    Engineering articles →
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </Container>
  )
}

function FactList({ title, items }: { title: string; items: Array<string> }) {
  return (
    <div>
      <h2 className="mb-3 font-mono text-[11px] tracking-[0.14em] text-subtle-foreground uppercase">
        {title}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item}>
            <TechBadge name={item} />
          </li>
        ))}
      </ul>
    </div>
  )
}
