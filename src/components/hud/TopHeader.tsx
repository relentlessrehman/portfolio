import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { BrandMark } from '#/components/shared/BrandMark'

interface TopHeaderProps {
  onJumpTop: () => void
  onJumpContact: () => void
  onOpenCommandPalette: () => void
}

const CENTER_LINKS = [
  { label: 'Projects', to: '/projects' },
  { label: 'Writing', to: '/writing' },
  { label: 'About', to: '/about' },
  { label: 'Résumé', to: '/resume' },
] as const

const MOBILE_EXTRA_LINKS = [
  { label: 'Skills', to: '/skills' },
  { label: 'Timeline', to: '/timeline' },
] as const

export function TopHeader({
  onJumpTop,
  onJumpContact,
  onOpenCommandPalette,
}: TopHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header id="hdr">
      <a
        className="v3-brand"
        href="#b0"
        onClick={(e) => {
          e.preventDefault()
          setMenuOpen(false)
          onJumpTop()
        }}
      >
        <BrandMark size={20} className="text-[#E9EAF0]" />
        <span className="v3-brand-name">Abdul Rehman</span>
      </a>

      <nav className="v3-nav" aria-label="Primary pages">
        <a
          className="v3-nav-link active"
          href="#b0"
          onClick={(e) => {
            e.preventDefault()
            onJumpTop()
          }}
        >
          Home
        </a>
        {CENTER_LINKS.map((item) => (
          <Link key={item.to} className="v3-nav-link" to={item.to}>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="v3-hdr-actions">
        <a
          className="v3-hdr-btn primary"
          href="#contact"
          onClick={(e) => {
            e.preventDefault()
            setMenuOpen(false)
            onJumpContact()
          }}
        >
          <span>Get in Touch</span>
          <span aria-hidden>↗</span>
        </a>
        <button
          className="v3-hdr-btn v3-mobile-menu-btn"
          type="button"
          aria-expanded={menuOpen}
          aria-label="Toggle site menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {menuOpen ? (
        <nav className="v3-mobile-menu" aria-label="Mobile page navigation">
          <a
            className="v3-mobile-link"
            href="#b0"
            onClick={(e) => {
              e.preventDefault()
              setMenuOpen(false)
              onJumpTop()
            }}
          >
            <span>Home</span>
            <span aria-hidden>↑</span>
          </a>
          {[...CENTER_LINKS, ...MOBILE_EXTRA_LINKS].map((item) => (
            <Link
              key={item.to}
              className="v3-mobile-link"
              to={item.to}
              onClick={() => setMenuOpen(false)}
            >
              <span>{item.label}</span>
              <span aria-hidden>↗</span>
            </Link>
          ))}
          <button
            type="button"
            className="v3-mobile-link"
            onClick={() => {
              setMenuOpen(false)
              onOpenCommandPalette()
            }}
          >
            <span>Jump</span>
            <span aria-hidden>⌘K</span>
          </button>
        </nav>
      ) : null}
    </header>
  )
}
