import { Link } from '@tanstack/react-router'
import { SplitHeading } from './SplitHeading'

export interface ProductOutcome {
  value: string
  label: string
}

export interface ProductFeature {
  title: string
  detail: string
}

type ProductAction =
  | { label: string; externalHref: string }
  | { label: string; to: '/projects/$slug'; slug: string }
  | { label: string; to: '/projects/madad/presentation' }

export interface ProductShowcaseProps {
  id: string
  sectionHeader?: {
    title: string
    subtitle: string
  }
  categoryLabel: string
  title: string
  description: string
  special: string
  stackLine: string
  outcomes: ReadonlyArray<ProductOutcome>
  features: ReadonlyArray<ProductFeature>
  primaryAction: ProductAction
  secondaryAction: ProductAction
}

function ActionButton({
  action,
  variant,
}: {
  action: ProductAction
  variant: 'accent' | 'ghost'
}) {
  const cls = `v3-btn ${variant}`
  if ('externalHref' in action) {
    return (
      <a
        className={cls}
        href={action.externalHref}
        target="_blank"
        rel="noopener noreferrer"
      >
        {action.label}
      </a>
    )
  }
  if ('slug' in action) {
    return (
      <Link className={cls} to={action.to} params={{ slug: action.slug }}>
        {action.label}
      </Link>
    )
  }
  return (
    <Link className={cls} to={action.to}>
      {action.label}
    </Link>
  )
}

export function ProductShowcase({
  id,
  sectionHeader,
  categoryLabel,
  title,
  description,
  special,
  stackLine,
  outcomes,
  features,
  primaryAction,
  secondaryAction,
}: ProductShowcaseProps) {
  const stackItems = stackLine
    .split('·')
    .map((item) => item.trim())
    .filter(Boolean)

  return (
    <section className="beat" id={id}>
      <div className="v3-wrap full-interact">
        {sectionHeader ? (
          <header
            className="selected-work-head r"
            style={{ ['--d' as string]: '0.08s' }}
          >
            <SplitHeading size="md" text={sectionHeader.title} />
            <p className="v3-lede selected-work-sub">{sectionHeader.subtitle}</p>
          </header>
        ) : null}

        <div className="product-grid">
          <div className="product-identity">
            <SplitHeading size="sm" text={title} />

            <p
              className="v3-lede product-lede r"
              style={{ ['--d' as string]: '0.18s' }}
            >
              {description}
            </p>

            <blockquote
              className="product-special r"
              style={{ ['--d' as string]: '0.24s' }}
            >
              <span className="product-special-label">Why it stands out</span>
              <p>{special}</p>
            </blockquote>

            <div
              className="product-stack-line r"
              style={{ ['--d' as string]: '0.28s' }}
            >
              <span className="product-stack-key">Stack</span>
              <ul className="product-stack-list" aria-label="Technology stack">
                {stackItems.map((tech) => (
                  <li key={tech} className="product-stack-chip">
                    {tech}
                  </li>
                ))}
              </ul>
            </div>

            <div className="v3-row r" style={{ ['--d' as string]: '0.32s' }}>
              <ActionButton action={primaryAction} variant="accent" />
              <ActionButton action={secondaryAction} variant="ghost" />
            </div>
          </div>

          <aside
            className="product-panel r"
            aria-label={`${title} product features`}
            style={{ ['--d' as string]: '0.22s' }}
          >
            <div className="product-panel-head">
              <span className="v3-mono">{categoryLabel}</span>
            </div>

            <div className="product-outcomes">
              {outcomes.map((item) => (
                <div className="product-outcome" key={item.label}>
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>

            <ol className="product-features">
              {features.map((feat, idx) => (
                <li className="product-feature" key={feat.title}>
                  <span className="v3-mono product-feat-num">0{idx + 1}</span>
                  <div>
                    <h3>{feat.title}</h3>
                    <p>{feat.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </div>
    </section>
  )
}
