import { Link } from '@tanstack/react-router'
import { content } from '#/content'
import { SplitHeading } from '../SplitHeading'

interface CatalogItem {
  index: string
  name: string
  kind: string
  summary: string
  stack: string
  date: string
  slug: string
  liveUrl?: string
  githubUrl: string
}

const CATALOG_ITEMS: Array<CatalogItem> = [
  {
    index: '01',
    name: 'DukaanOS',
    kind: 'Product',
    summary:
      'Voice-first Urdu digital ledger and inventory assistant for local retailers.',
    stack: 'Next.js · Supabase',
    date: 'Dec 2026',
    slug: 'dukaanos',
    liveUrl: 'https://dukaanos-xi.vercel.app',
    githubUrl: 'https://github.com/rehmanoncloud9/dukaanos',
  },
  {
    index: '02',
    name: 'Raabta AI',
    kind: 'Prototype',
    summary:
      'Multilingual marketplace connecting customers with trusted local service providers.',
    stack: 'Flutter · FastAPI',
    date: 'May 2026',
    slug: 'raabta-ai',
    githubUrl: 'https://github.com/rehmanoncloud9/raabta-ai',
  },
  {
    index: '03',
    name: 'SnapType',
    kind: 'Open-Source Tool',
    summary:
      'Open-source Windows text expander with application-specific shortcuts and offline execution.',
    stack: 'Python · Windows',
    date: 'Oct 2026',
    slug: 'snaptype',
    githubUrl: 'https://github.com/rehmanoncloud9/snaptype',
  },
  {
    index: '04',
    name: 'LimitTrack',
    kind: 'Desktop Utility',
    summary:
      'Desktop utility for monitoring usage quotas and reset cycles across AI coding tools.',
    stack: 'TypeScript · React',
    date: 'Nov 2026',
    slug: 'limittrack',
    githubUrl: 'https://github.com/rehmanoncloud9/limittrack',
  },
  {
    index: '05',
    name: 'Password Security Analyzer',
    kind: 'Interactive Tool',
    summary:
      'Interactive tool explaining password strength, weaknesses, and real cracking risks.',
    stack: 'React 19 · Web Crypto',
    date: 'Dec 2026',
    slug: 'password-security-lab',
    githubUrl: 'https://github.com/rehmanoncloud9/password-security-lab',
  },
  {
    index: '06',
    name: 'Academic File Organizer',
    kind: 'Desktop Utility',
    summary:
      'Automated desktop utility for organizing scattered academic documents by course.',
    stack: 'Python · SQLite',
    date: 'Jun 2026',
    slug: 'course-files-organizer',
    githubUrl: 'https://github.com/rehmanoncloud9/course-file-organizer',
  },
]

export function BuildsSection() {
  return (
    <section className="beat" id="b11">
      <div className="v3-wrap full-interact">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <SplitHeading size="md" text="Other Builds & Experiments" />
            <p className="v3-lede r" style={{ ['--d' as string]: '0.18s' }}>
              Smaller products, open-source tools, and engineering experiments
              exploring different problems and technologies.
            </p>
          </div>
          <Link className="repo-link hi" to="/projects">
            All {content.projects.length} case studies →
          </Link>
        </div>

        <div className="catalog-list">
          {CATALOG_ITEMS.map((item, idx) => (
            <article
              key={item.slug}
              className="catalog-row r"
              style={{ ['--d' as string]: `${0.14 + idx * 0.04}s` }}
            >
              <span className="v3-mono catalog-idx">{item.index}</span>
              <div className="catalog-main">
                <h3>{item.name}</h3>
                <p>{item.summary}</p>
              </div>
              <div className="catalog-meta">
                <span>{item.kind}</span>
                <span>{item.stack}</span>
                <span>{item.date}</span>
              </div>
              <div className="catalog-links">
                {item.liveUrl ? (
                  <a
                    href={item.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Live ↗
                  </a>
                ) : null}
                <a
                  href={item.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub ↗
                </a>
                <Link to="/projects/$slug" params={{ slug: item.slug }}>
                  Case study →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
