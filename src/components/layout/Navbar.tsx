import { Link } from '@tanstack/react-router'
import { content } from '#/content'
import { primaryNav } from '#/config/nav'
import { BrandMark } from '#/components/shared/BrandMark'
import { openCommandPalette } from '#/features/search/lib/palette-events'
import { openMobileNav } from './nav-drawer-events'

/**
 * Unified Orbital Void top navigation bar for all secondary routes,
 * matching the unboxed luxury v3 home header.
 */
export function Navbar() {
  return (
    <header className="site-nav border-b border-hairline bg-[#05070e]/75 backdrop-blur-md print:hidden">
      <nav aria-label="Primary" className="site-nav__inner gap-4">
        <Link
          to="/"
          className="inline-flex shrink-0 items-center gap-2.5 font-display text-[15px] font-semibold tracking-[-0.025em] text-foreground transition-opacity hover:opacity-80"
          aria-label={`${content.profile.name}, home`}
        >
          <BrandMark size={20} className="text-[#E9EAF0]" />
          <span>{content.profile.name}</span>
        </Link>

        <ul className="hidden items-center gap-5 lg:flex">
          {primaryNav.map((item) => (
            <li key={item.href}>
              <Link
                to={item.href}
                className="inline-flex items-center text-[13.5px] font-normal tracking-[-0.01em] text-muted-foreground transition-colors hover:text-foreground [&.active]:text-accent"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label="Open command palette (Ctrl+K)"
            className="inline-flex items-center rounded-full border border-border px-3 py-1.5 font-mono text-[11px] tracking-[0.06em] text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
          >
            ⌘K
          </button>

          <Link
            to="/contact"
            className="hidden items-center rounded-full border border-border-strong px-4 py-1.5 text-[13px] font-medium text-foreground transition-colors hover:border-accent hover:text-accent sm:inline-flex"
          >
            Contact
          </Link>

          <button
            type="button"
            onClick={openMobileNav}
            aria-label="Open site menu"
            className="inline-flex items-center rounded-full border border-border px-3.5 py-1.5 text-[13px] font-medium text-foreground transition-colors hover:border-accent lg:hidden"
          >
            Menu
          </button>
        </div>
      </nav>
    </header>
  )
}
