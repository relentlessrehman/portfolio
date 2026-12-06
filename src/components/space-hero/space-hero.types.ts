import type { ElementType, MouseEventHandler } from 'react'

export interface HeroLink {
  label: string
  href: string
  /** Opens in a new tab with rel="noopener noreferrer" and shows the ↗ glyph. */
  external?: boolean
}

export interface HeroSocialLink extends HeroLink {
  icon: 'github' | 'linkedin' | 'resume' | 'message'
}

export interface HeroSection {
  /** Accessible name of the section dot (the visible label is its index: 01, 02 …). */
  label: string
  /** id of the element to observe/scroll to. Optional – without it the dot is a plain link. */
  targetId?: string
  href: string
}

export interface SpaceHeroProps {
  /** Section id attribute. Defaults to 'top'. */
  id?: string
  /** Heading element level for the display title. Use 'h2' when embedded below an existing <h1>. */
  headingAs?: 'h1' | 'h2'
  brand?: { name: string; href?: string }

  /** Show the in-hero navigation bar. Set to false when the site already renders its own header. */
  showNav?: boolean
  nav?: HeroLink[]
  /** href of the current nav item (underlined in the accent colour). */
  activeNavHref?: string
  /** Pill on the far right of the nav bar. */
  navCta?: HeroLink
  /** Called by the "Ctrl K" pill. Default: dispatches a Ctrl+K keydown so an existing command palette opens. */
  onOpenSearch?: () => void

  eyebrow?: string[]
  headline?: { lead: string; accent: string }
  description?: string

  /** Primary CTA – the liquid-glass button. Rendered as a plain mailto: link by default. */
  email?: string
  /** Override the CTA target (e.g. a router path). Defaults to `mailto:${email}`. */
  contactHref?: string
  contactTitle?: string
  onContactClick?: MouseEventHandler<HTMLAnchorElement>
  /** Round arrow button next to the CTA. Pass `null` to hide it. */
  secondaryCta?: HeroLink | null

  socials?: HeroSocialLink[]
  /** Optional button action appended to the social links row (e.g. Back to top). */
  topAction?: { label: string; onClick: () => void }
  /** Show the right-side 01–05 section rail. Set to false when a global chapter rail is present. */
  showRail?: boolean
  sections?: HeroSection[]
  /** "Scroll to explore" target. Pass `null` to hide the indicator. */
  scrollTo?: { label: string; href: string } | null

  /** Component used to render internal links (e.g. TanStack Router's <Link>). It receives `to` AND `href`. */
  linkComponent?: ElementType
  className?: string
}
