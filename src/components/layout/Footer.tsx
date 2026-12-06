import { Link } from '@tanstack/react-router'
import { ArrowUp, ArrowUpRight, Mail, MapPin } from 'lucide-react'
import { SiGithub } from 'react-icons/si'
import { FaLinkedinIn } from 'react-icons/fa6'
import { useReducedMotion } from 'motion/react'
import { content, featuredSocials } from '#/content'
import { footerGroups } from '#/config/nav'
import { BrandMark } from '#/components/shared/BrandMark'
import { cn } from '#/lib/utils'
import { MotionToggle } from './MotionToggle'

function SocialIcon({ platform }: { platform: string }) {
  switch (platform) {
    case 'github':
      return <SiGithub className="size-3.5 shrink-0" aria-hidden />
    case 'linkedin':
      return <FaLinkedinIn className="size-3.5 shrink-0" aria-hidden />
    default:
      return <Mail className="size-3.5 shrink-0" aria-hidden />
  }
}

export function Footer() {
  const year = new Date().getFullYear()
  const reducedMotion = useReducedMotion()

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <footer className="relative z-10 overflow-hidden border-t border-white/[0.08] bg-[#06080f] print:hidden">
      {/* Subtle luxury warm copper ambient glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(48% 65% at 16% 35%, rgba(224, 122, 71, 0.08) 0%, transparent 72%), radial-gradient(38% 45% at 88% 92%, rgba(224, 122, 71, 0.06) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[78rem] px-[clamp(1.25rem,4vw,3rem)] pt-12 pb-10 lg:pt-16 lg:pb-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-start lg:gap-12">
          {/* Left Identity & Social Pills */}
          <div className="flex flex-col items-start">
            <Link
              to="/"
              className="group inline-flex items-center gap-3 transition-opacity hover:opacity-90"
            >
              <BrandMark size={26} className="text-[#f4f6fb]" />
              <span className="font-display text-[clamp(1.75rem,3vw,2.35rem)] leading-none font-semibold tracking-[-0.04em] bg-gradient-to-b from-white via-[#eef2f8] to-[#9aa6be] bg-clip-text text-transparent">
                {content.profile.name}
              </span>
            </Link>

            <div className="mt-4 flex items-center gap-3">
              <span
                className="h-[1.5px] w-7 shrink-0 rounded-full bg-[#e07a47]"
                aria-hidden="true"
              />
              <p className="font-mono text-[10.5px] tracking-[0.2em] text-muted-foreground uppercase">
                Founder · Builder · Engineer
              </p>
            </div>

            <p className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] text-foreground/85">
              <MapPin
                className="size-3.5 shrink-0 text-muted-foreground"
                aria-hidden
              />
              <span>Stayza · Islamabad</span>
            </p>

            <ul className="mt-7 flex flex-wrap gap-2.5">
              {featuredSocials.map((link, idx) => {
                const isPrimary = idx === 0
                return (
                  <li key={link.platform}>
                    <a
                      href={link.url}
                      target={link.platform === 'email' ? undefined : '_blank'}
                      rel="noreferrer"
                      className={cn(
                        'inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-[12.5px] font-medium transition-all duration-200',
                        isPrimary
                          ? 'border-[#e07a47]/55 bg-[#e07a47]/[0.1] text-white shadow-[0_0_24px_-6px_rgba(224,122,71,0.45)] hover:border-[#e07a47] hover:bg-[#e07a47]/[0.18]'
                          : 'border-white/[0.12] bg-white/[0.03] text-foreground/90 hover:border-[#e07a47]/55 hover:bg-white/[0.06] hover:text-white',
                      )}
                    >
                      <SocialIcon platform={link.platform} />
                      <span>{link.label}</span>
                      <ArrowUpRight
                        className="size-3 text-muted-foreground"
                        aria-hidden
                      />
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Right Navigation Columns */}
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-white/[0.08] pt-8 sm:grid-cols-3 sm:gap-x-10 lg:border-t-0 lg:border-l lg:border-white/[0.08] lg:pt-0 lg:pl-14"
          >
            {footerGroups.map((group) =>
              group.items.length > 0 ? (
                <div key={group.title}>
                  <h2 className="mb-3.5 flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
                    <span>{group.title}</span>
                    <span className="text-[#e07a47]" aria-hidden>
                      /
                    </span>
                  </h2>
                  <ul className="space-y-2">
                    {group.items.map((item) => (
                      <li key={item.href}>
                        {item.href.startsWith('/') && !item.href.includes('.') ? (
                          <Link
                            to={item.href}
                            className="inline-block py-0.5 text-[13.5px] text-foreground/75 transition-colors hover:text-white [&.active]:text-[#e07a47]"
                          >
                            {item.label}
                          </Link>
                        ) : (
                          <a
                            href={item.href}
                            className="inline-block py-0.5 text-[13.5px] text-foreground/75 transition-colors hover:text-white"
                          >
                            {item.label}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null,
            )}
          </nav>
        </div>
      </div>

      {/* Luminous Warm Copper Hairline + Bottom Bar */}
      <div className="relative mx-auto max-w-[78rem] px-[clamp(1.25rem,4vw,3rem)]">
        <div
          className="h-px w-full bg-gradient-to-r from-white/[0.06] via-[#e07a47]/55 to-white/[0.06]"
          aria-hidden="true"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 py-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          <p className="text-[12.5px] text-muted-foreground">
            © {year} {content.profile.name}.
          </p>

          <div className="flex items-center gap-2 sm:gap-3">
            <MotionToggle
              dotClassName="bg-[#e07a47]"
              className="px-2 text-[11px] text-muted-foreground hover:text-foreground"
            />
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="inline-flex size-9 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-foreground/85 transition-colors hover:border-[#e07a47]/60 hover:bg-[#e07a47]/10 hover:text-white"
            >
              <ArrowUp className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
