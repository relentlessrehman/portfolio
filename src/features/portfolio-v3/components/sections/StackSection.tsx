import { Link } from '@tanstack/react-router'
import { SplitHeading } from '../SplitHeading'

const EXPERTISE_ROWS = [
  {
    index: '01',
    discipline: 'Programming Languages',
    primary: 'TypeScript, C++, Python',
    supporting: 'Also used in projects: Java, Kotlin, SQL',
  },
  {
    index: '02',
    discipline: 'Web & Mobile',
    primary: 'React, Next.js, TanStack Start, Tailwind CSS',
    supporting: 'Also used in projects: React Native, Expo, Three.js',
  },
  {
    index: '03',
    discipline: 'Databases & Retrieval',
    primary: 'PostgreSQL, Supabase, SQLite',
    supporting: 'Also used in projects: PostGIS, BM25, HNSW',
  },
  {
    index: '04',
    discipline: 'Backend & Infrastructure',
    primary: 'Vercel, GitHub Actions',
    supporting: 'Also used in projects: FastAPI, Firebase',
  },
  {
    index: '05',
    discipline: 'Desktop & Systems',
    primary: 'Qt, JavaFX, Web Crypto',
    supporting: 'Applied across coursework, labs, and local utilities',
  },
] as const

export function StackSection() {
  return (
    <section className="beat" id="b13">
      <div className="v3-wrap full-interact">
        <div className="v3-split">
          <div>
            <SplitHeading size="md" text="Technical Expertise" />
            <p className="v3-lede r" style={{ ['--d' as string]: '0.24s' }}>
              Technologies and engineering disciplines I’ve worked with across
              production products, mobile applications, and systems projects.
            </p>
            <p className="expertise-note r" style={{ ['--d' as string]: '0.28s' }}>
              Each category separates tools used heavily in shipped products
              from technologies applied in coursework and experiments.
            </p>
            <div className="v3-row r" style={{ ['--d' as string]: '0.32s' }}>
              <Link className="v3-btn ghost" to="/skills">
                Full skill inventory →
              </Link>
            </div>
          </div>

          <div className="stack-index">
            {EXPERTISE_ROWS.map((row, idx) => (
              <div
                key={row.index}
                className="stack-row r"
                style={{ ['--d' as string]: `${0.18 + idx * 0.06}s` }}
              >
                <span className="v3-mono stack-idx">{row.index}</span>
                <div className="stack-body">
                  <h4>{row.discipline}</h4>
                  <p className="stack-primary">{row.primary}</p>
                  <p className="stack-supporting">{row.supporting}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
