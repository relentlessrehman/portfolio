import { Link } from '@tanstack/react-router'
import { content, featuredSocials } from '#/content'
import { footerGroups } from '#/config/nav'
import { BrandMark } from '#/components/shared/BrandMark'
import { MotionToggle } from './MotionToggle'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="credits print:hidden">
      <div className="credits__inner">
        <div className="credits__lead">
          <div className="flex items-center gap-2.5">
            <BrandMark size={22} className="text-[#E9EAF0]" />
            <p className="credits__name">Abdul Rehman</p>
          </div>
          <p className="text-small text-subtle-foreground">
            Stayza · Islamabad
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            {featuredSocials.map((link) => (
              <li key={link.platform}>
                <a
                  href={link.url}
                  target={link.platform === 'email' ? undefined : '_blank'}
                  rel="noreferrer"
                  className="nav-label text-muted-foreground transition-colors hover:text-accent"
                >
                  {link.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Footer" className="credits__nav">
          {footerGroups.map((group) =>
            group.items.length > 0 ? (
              <div key={group.title}>
                <h2 className="nav-label mb-4 text-subtle-foreground">
                  {group.title}
                </h2>
                <ul className="space-y-2.5">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      {item.href.startsWith('/') && !item.href.includes('.') ? (
                        <Link
                          to={item.href}
                          className="text-small text-muted-foreground transition-colors hover:text-accent"
                        >
                          {item.label}
                        </Link>
                      ) : (
                        <a
                          href={item.href}
                          className="text-small text-muted-foreground transition-colors hover:text-accent"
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

      <div className="credits__base">
        <p className="text-small text-subtle-foreground">
          © {year} {content.profile.name}.
        </p>
        <MotionToggle className="text-subtle-foreground hover:text-foreground" />
      </div>
    </footer>
  )
}
