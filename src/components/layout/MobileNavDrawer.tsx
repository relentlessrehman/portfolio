import { useEffect, useRef } from 'react'
import { Link } from '@tanstack/react-router'
import { Search, X } from 'lucide-react'
import { footerGroups } from '#/config/nav'
import { openCommandPalette } from '#/features/search/lib/palette-events'
import { OPEN_MOBILE_NAV_EVENT } from './nav-drawer-events'
import { MotionToggle } from './MotionToggle'

interface MobileNavDrawerProps {
  onOpenSearch?: () => void
}

/**
 * Mobile navigation drawer listing every page across the portfolio.
 */
export function MobileNavDrawer({ onOpenSearch }: MobileNavDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  function close() {
    dialogRef.current?.close()
  }

  useEffect(() => {
    function handleOpenEvent() {
      dialogRef.current?.showModal()
    }
    window.addEventListener(OPEN_MOBILE_NAV_EVENT, handleOpenEvent)
    return () =>
      window.removeEventListener(OPEN_MOBILE_NAV_EVENT, handleOpenEvent)
  }, [])

  return (
    <dialog
      ref={dialogRef}
      onClose={close}
      onClick={(event) => {
        if (event.target === dialogRef.current) close()
      }}
      aria-label="Site menu"
      className="nav-drawer m-0 ml-auto h-dvh max-h-dvh w-[min(85vw,22rem)] max-w-none bg-transparent p-0 backdrop:bg-[#03050c]/75 backdrop:backdrop-blur-md"
    >
      <div className="flex h-full flex-col overflow-y-auto rounded-l-2xl border-l border-border bg-[#0c101d] p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-foreground shadow-2xl">
        <div className="flex items-center justify-between border-b border-hairline pb-4">
          <span className="font-mono text-mono-sm tracking-widest text-accent uppercase">
            Navigation
          </span>
          <button
            type="button"
            onClick={close}
            aria-label="Close menu"
            className="rounded-lg border border-border p-1.5 text-muted-foreground transition-colors hover:border-accent hover:text-foreground"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <MotionToggle className="-ml-2 text-muted-foreground" />
          <button
            type="button"
            onClick={() => {
              close()
              if (onOpenSearch) onOpenSearch()
              else openCommandPalette()
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white/[0.03] px-3 py-1.5 text-small text-muted-foreground transition-colors hover:border-accent hover:text-foreground"
          >
            <Search className="size-3.5" aria-hidden />
            Search
          </button>
        </div>

        <nav aria-label="All pages" className="mt-4 flex-1 space-y-6">
          <div>
            <Link
              to="/"
              activeOptions={{ exact: true }}
              onClick={close}
              className="block rounded-lg px-2.5 py-2 text-body font-medium text-foreground hover:bg-surface-raised [&.active]:text-accent"
            >
              Home
            </Link>
          </div>

          {footerGroups.map((group) =>
            group.items.length > 0 ? (
              <div key={group.title}>
                <h2 className="mb-2 px-2.5 font-mono text-[10.5px] tracking-widest text-subtle-foreground uppercase">
                  {group.title}
                </h2>
                <ul>
                  {group.items.map((item) => (
                    <li key={item.href}>
                      {item.href.startsWith('/') && !item.href.includes('.') ? (
                        <Link
                          to={item.href}
                          onClick={close}
                          className="block rounded-lg px-2.5 py-2 text-small text-muted-foreground transition-colors hover:bg-surface-raised hover:text-accent [&.active]:text-accent"
                        >
                          {item.label}
                        </Link>
                      ) : (
                        <a
                          href={item.href}
                          onClick={close}
                          className="block rounded-lg px-2.5 py-2 text-small text-muted-foreground transition-colors hover:bg-surface-raised hover:text-accent"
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
    </dialog>
  )
}
