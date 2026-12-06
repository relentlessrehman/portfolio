import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Search } from 'lucide-react'
import { primaryNav } from '#/config/nav'
import { BrandMark } from '#/components/shared/BrandMark'
import { openMobileNav } from '#/components/layout/nav-drawer-events'

interface TopHeaderProps {
  onJumpTop: () => void
  onJumpContact: () => void
  onOpenCommandPalette: () => void
}

export function TopHeader({
  onJumpTop,
  onJumpContact,
  onOpenCommandPalette,
}: TopHeaderProps) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header id="hdr" className={scrolled ? 'scrolled' : undefined}>
      <a
        className="v3-brand"
        href="#b0"
        onClick={(e) => {
          e.preventDefault()
          onJumpTop()
        }}
      >
        <BrandMark size={20} className="text-[#E9EAF0]" />
        <span className="v3-brand-name">Abdul Rehman</span>
      </a>

      <nav className="v3-nav" aria-label="Primary pages">
        {primaryNav.map((item) => (
          <Link key={item.href} className="v3-nav-link" to={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="v3-hdr-actions">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          aria-label="Search site (Ctrl+K or /)"
          className="v3-hdr-search"
        >
          <Search className="size-3.5" aria-hidden />
          <span className="v3-hdr-search-kbd">Ctrl K</span>
        </button>

        <a
          className="v3-hdr-btn primary v3-hdr-cta"
          href="#contact"
          onClick={(e) => {
            e.preventDefault()
            onJumpContact()
          }}
        >
          <span>Contact</span>
          <span aria-hidden>↗</span>
        </a>

        <button
          className="v3-hdr-btn v3-mobile-menu-btn"
          type="button"
          aria-label="Open site menu"
          onClick={openMobileNav}
        >
          Menu
        </button>
      </div>
    </header>
  )
}
