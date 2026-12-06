import { Link } from '@tanstack/react-router'
import { Search } from 'lucide-react'
import { content } from '#/content'
import { primaryNav } from '#/config/nav'
import { BrandMark } from '#/components/shared/BrandMark'
import { openCommandPalette } from '#/features/search/lib/palette-events'
import { openMobileNav } from './nav-drawer-events'

/**
 * Unified Orbital Void top navigation bar for all secondary routes,
 * matching the restrained luxury header across the portfolio.
 */
export function Navbar() {
  return (
    <header className="site-nav border-b border-hairline bg-[#05070e]/82 backdrop-blur-xl print:hidden">
      <nav aria-label="Primary" className="site-nav__inner gap-4">
        <Link
          to="/"
          activeOptions={{ exact: true }}
          className="inline-flex shrink-0 items-center gap-2.5 font-display text-[15px] font-semibold tracking-[-0.025em] text-foreground transition-opacity hover:opacity-80"
          aria-label={`${content.profile.name}, home`}
        >
          <BrandMark size={20} className="text-[#E9EAF0]" />
          <span>{content.profile.name}</span>
        </Link>

        <ul className="hidden items-center gap-6 lg:flex">
          {primaryNav.map((item) => (
            <li key={item.href}>
              <Link
                to={item.href}
                className="relative inline-flex items-center py-1 text-[13.5px] font-normal tracking-[-0.01em] text-muted-foreground transition-colors hover:text-foreground [&.active]:font-medium [&.active]:text-foreground [&.active]:after:absolute [&.active]:after:inset-x-0 [&.active]:after:-bottom-0.5 [&.active]:after:h-[1.5px] [&.active]:after:bg-[#e07a47]"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label="Search site (Ctrl+K or /)"
            className="inline-flex h-9 items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 text-muted-foreground transition-colors hover:border-white/[0.24] hover:text-foreground"
          >
            <Search className="size-3.5" aria-hidden />
            <span className="hidden font-mono text-[11px] tracking-[0.06em] md:inline">
              Ctrl K
            </span>
          </button>

          <Link
            to="/contact"
            className="hidden h-9 items-center rounded-full bg-[#f4f6fb] px-4.5 text-[13px] font-medium text-[#05070e] transition-all hover:bg-white sm:inline-flex [&.active]:bg-[#e07a47] [&.active]:text-[#05070e]"
          >
            Contact
          </Link>

          <button
            type="button"
            onClick={openMobileNav}
            aria-label="Open site menu"
            className="inline-flex h-9 items-center rounded-full border border-border px-3.5 text-[13px] font-medium text-foreground transition-colors hover:border-accent lg:hidden"
          >
            Menu
          </button>
        </div>
      </nav>
    </header>
  )
}
