import { useCallback, useRef } from 'react'
import type { CSSProperties, ElementType, ReactNode } from 'react'
import './space-hero.css'
import { heroDefaults } from './space-hero.defaults'
import type { HeroLink, HeroSocialLink, SpaceHeroProps } from './space-hero.types'
import { LiquidGlassCta } from './LiquidGlassCta'
import { useHeroMotion } from './useHeroMotion'
import { useOrbitalMotion } from './useOrbitalMotion'
import { useActiveSection } from './useActiveSection'
import {
  IconArrowUp,
  IconArrowUpRight,
  IconGithub,
  IconLinkedin,
  IconMessage,
  IconMouse,
  IconResume,
  IconSearch,
  LogoMark,
} from './icons'

const SOCIAL_ICONS = {
  github: IconGithub,
  linkedin: IconLinkedin,
  resume: IconResume,
  message: IconMessage,
} as const

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

function ExternalAttrs(l: HeroLink) {
  return l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {}
}

export function SpaceHero(props: SpaceHeroProps) {
  const {
    id = 'top',
    headingAs = 'h1',
    brand = heroDefaults.brand,
    showNav = heroDefaults.showNav,
    nav = heroDefaults.nav,
    activeNavHref = heroDefaults.activeNavHref,
    navCta = heroDefaults.navCta,
    onOpenSearch,
    eyebrow = heroDefaults.eyebrow,
    headline = heroDefaults.headline,
    description = heroDefaults.description,
    email = heroDefaults.email,
    contactHref,
    contactTitle,
    onContactClick,
    secondaryCta = heroDefaults.secondaryCta,
    socials = heroDefaults.socials,
    topAction,
    showRail = true,
    sections = heroDefaults.sections,
    scrollTo = heroDefaults.scrollTo,
    linkComponent,
    className,
  } = props

  const rootRef = useRef<HTMLElement>(null)
  const systemParRef = useRef<HTMLDivElement>(null)
  const fgParRef = useRef<HTMLDivElement>(null)
  const planetRef = useRef<HTMLCanvasElement>(null)
  useHeroMotion(rootRef, systemParRef, fgParRef)
  useOrbitalMotion(rootRef, planetRef)
  const activeSection = useActiveSection(showRail ? sections.map((s) => s.targetId) : [])

  const Heading = headingAs
  const titleId = id === 'top' ? 'sh-title' : `${id}-title`

  const Link: ElementType = linkComponent ?? 'a'
  const isInternal = (href: string) => href.startsWith('/') && !href.startsWith('//')
  const renderLink = (l: HeroLink, children: ReactNode, cls?: string, extra?: Record<string, unknown>) =>
    isInternal(l.href) && linkComponent ? (
      <Link to={l.href} href={l.href} className={cls} {...extra}>
        {children}
      </Link>
    ) : (
      <a href={l.href} className={cls} {...ExternalAttrs(l)} {...extra}>
        {children}
      </a>
    )

  const openSearch = useCallback(() => {
    if (onOpenSearch) return onOpenSearch()
    // Hand off to whatever global command palette is listening for Ctrl/Cmd+K.
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }))
  }, [onOpenSearch])

  const href = contactHref ?? `mailto:${email}`

  return (
    <section
      ref={rootRef}
      id={id}
      className={['sh-root', !showNav && 'sh-root--no-nav', className].filter(Boolean).join(' ')}
      aria-labelledby={titleId}
    >
      {/* ───────────── cinematic art (decorative, compositor-optimized) ───────────── */}
      <div className="sh-art" aria-hidden="true">
        <div className="sh-art__base" />
        <div className="sh-stage">
          <div className="sh-nebula" />
          <div className="sh-stars" />
          <div ref={systemParRef} className="sh-par sh-par--system">
            <div className="sh-system">
              <div className="sh-ringmask sh-ringmask--back">
                <div className="sh-ring sh-ring--back">
                  <div className="sh-ring__plane" />
                </div>
              </div>
              <div className="sh-planet" />
              <canvas ref={planetRef} className="sh-planet-gl" />
              <div className="sh-ringmask sh-ringmask--front">
                <div className="sh-ring sh-ring--front">
                  <div className="sh-ring__plane" />
                </div>
              </div>
              <div className="sh-rocks" />
              <div className="sh-flare" />
            </div>
          </div>
          <div ref={fgParRef} className="sh-par sh-par--fg">
            <div className="sh-fg" />
          </div>
        </div>
        <div className="sh-scrim" />
      </div>

      {/* ───────────── navigation ───────────── */}
      {showNav && (
        <header className="sh-nav" style={delay(0)}>
          {renderLink(
            { label: brand.name, href: brand.href ?? '/' },
            <>
              <LogoMark className="sh-nav__logo" />
              <span>{brand.name}</span>
            </>,
            'sh-nav__brand',
          )}
          <nav className="sh-nav__links" aria-label="Primary">
            {nav.map((l) =>
              renderLink(l, l.label, 'sh-nav__link', l.href === activeNavHref ? { 'aria-current': 'page' } : undefined),
            )}
          </nav>
          <div className="sh-nav__right">
            <button type="button" className="sh-nav__search" onClick={openSearch} aria-label="Search (Ctrl K)">
              <IconSearch />
              <kbd>Ctrl K</kbd>
            </button>
            {renderLink(
              navCta,
              <>
                {navCta.label}
                <IconArrowUpRight />
              </>,
              'sh-nav__cta',
            )}
          </div>
          <details className="sh-menu">
            <summary aria-label="Menu">
              <span />
              <span />
            </summary>
            <div className="sh-menu__panel">
              {nav.map((l) => renderLink(l, l.label, 'sh-menu__link'))}
            </div>
          </details>
        </header>
      )}

      {/* ───────────── copy ───────────── */}
      <div className="sh-content">
        <p className="sh-eyebrow" style={delay(120)}>
          <i aria-hidden="true" />
          {eyebrow.join(' / ')}
        </p>

        <Heading id={titleId} className="sh-h1">
          <span className="sh-h1__line" style={delay(220)}>
            {headline.lead}
          </span>{' '}
          <span className="sh-h1__line sh-h1__accent" style={delay(420)}>
            {headline.accent}
          </span>
        </Heading>

        <p className="sh-lede" style={delay(640)}>
          {description}
        </p>

        <div className="sh-cta" style={delay(820)}>
          <LiquidGlassCta href={href} title={contactTitle} onClick={onContactClick}>
            {email}
          </LiquidGlassCta>
          {secondaryCta &&
            renderLink(
              secondaryCta,
              <>
                <IconArrowUpRight />
                <span className="sh-sr">{secondaryCta.label}</span>
              </>,
              'sh-orb',
            )}
        </div>

        <ul className="sh-social" style={delay(960)}>
          {socials.map((s: HeroSocialLink) => {
            const Icon = SOCIAL_ICONS[s.icon]
            return (
              <li key={s.label}>
                {renderLink(
                  s,
                  <>
                    <Icon />
                    <span>{s.label}</span>
                    {s.external && <IconArrowUpRight className="sh-social__out" />}
                  </>,
                  'sh-social__link',
                )}
              </li>
            )
          })}
          {topAction && (
            <li>
              <button type="button" id="back-top" className="sh-social__link sh-social__btn" onClick={topAction.onClick}>
                <IconArrowUp />
                <span>{topAction.label}</span>
              </button>
            </li>
          )}
        </ul>
      </div>

      {/* ───────────── section rail ───────────── */}
      {showRail && sections.length > 0 && (
        <nav className="sh-rail" aria-label="Page sections" style={delay(1100)}>
          {sections.map((s, i) => (
            <a
              key={s.href}
              href={s.href}
              className="sh-rail__item"
              aria-label={s.label}
              aria-current={i === activeSection ? 'true' : undefined}
            >
              <b aria-hidden="true" />
              <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            </a>
          ))}
        </nav>
      )}

      {scrollTo && (
        <a className="sh-scroll" href={scrollTo.href} style={delay(1200)}>
          <IconMouse className="sh-scroll__mouse" />
          <span>{scrollTo.label}</span>
        </a>
      )}
    </section>
  )
}
