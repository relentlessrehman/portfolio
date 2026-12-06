import { Link } from '@tanstack/react-router'
import { postBySlug, posts } from '#/features/writing/lib/posts'
import type { Post } from '#/features/writing/lib/posts'
import { SplitHeading } from '../SplitHeading'

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

const FEATURED_POST_SLUGS = [
  'offline-hybrid-search-python-cpp',
  'snaptype-free-windows-text-expander',
  'tanstack-start-portfolio-seo',
] as const

function formatMonthYear(dateStr: string): string {
  const [year, month] = dateStr.split('-')
  const mIdx = Number(month) - 1
  if (!Number.isNaN(mIdx) && MONTH_NAMES[mIdx]) {
    return `${MONTH_NAMES[mIdx]} ${year}`
  }
  return year
}

export function WritingCredentialsSection() {
  const selected = FEATURED_POST_SLUGS.map((slug) => postBySlug(slug)).filter(
    (p): p is Post => p !== undefined,
  )
  const displayPosts = selected.length === 3 ? selected : posts.slice(0, 3)

  return (
    <section className="beat" id="b12">
      <div className="v3-wrap full-interact">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <SplitHeading size="md" text="Writing & Research" />
            <p className="v3-lede r" style={{ ['--d' as string]: '0.18s' }}>
              Technical notes and practical explorations into software
              engineering, architecture, and the process of building products.
            </p>
          </div>
          <Link className="repo-link hi" to="/writing">
            All {posts.length} articles →
          </Link>
        </div>

        <div className="writing-list r" style={{ ['--d' as string]: '0.22s' }}>
          {displayPosts.map((post) => (
            <Link
              key={post.slug}
              className="w-item"
              to="/writing/$slug"
              params={{ slug: post.slug }}
            >
              <div>
                <h4>{post.title}</h4>
                <p>{post.description}</p>
              </div>
              <span className="w-meta">
                {formatMonthYear(post.publishedAt)} ·{' '}
                {post.readingStats.minutes} min
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
