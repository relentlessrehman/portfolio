import { useEffect } from 'react'
import {
  HeadContent,
  Outlet,
  Scripts,
  ScrollRestoration,
  createRootRoute,
  useMatches,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { Analytics } from '@vercel/analytics/react'

import { printConsoleGreeting } from '#/lib/easter-egg'
import { Navbar } from '#/components/layout/Navbar'
import { MobileNavDrawer } from '#/components/layout/MobileNavDrawer'
import { Footer } from '#/components/layout/Footer'
import { BackToTop } from '#/components/shared/BackToTop'
import { NotFound } from '#/components/layout/NotFound'
import { CommandPalette } from '#/features/search/components/CommandPalette'
import { PageViewTracker } from '#/features/analytics/components/PageViewTracker'
import { MODE_SCRIPT } from '#/features/film/engine/mode'

import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1, viewport-fit=cover',
      },
      { name: 'theme-color', content: '#05070e' },
      {
        name: 'google-site-verification',
        content: 'IlmZDs_7ASlO04SbWRPcLN8fNRmaf6Gpm-GJdV7iec8',
      },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous' as const,
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@400;500;600;700&display=swap',
      },
      { rel: 'stylesheet', href: appCss },
      {
        rel: 'alternate',
        type: 'application/rss+xml',
        title: 'RSS',
        href: '/rss.xml',
      },
      { rel: 'icon', type: 'image/svg+xml', href: '/ar-favicon.svg' },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '32x32',
        href: '/favicon-32x32.png',
      },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '16x16',
        href: '/favicon-16x16.png',
      },
      {
        rel: 'apple-touch-icon',
        sizes: '180x180',
        href: '/apple-touch-icon-180x180.png',
      },
      { rel: 'manifest', href: '/manifest.json' },
      // Each route supplies its own seoHead() payload (title, description, canonical, robots, OG).
    ],
  }),
  notFoundComponent: NotFound,
  shellComponent: RootDocument,
  component: RootLayout,
})

function RootLayout() {
  useEffect(() => {
    printConsoleGreeting()
  }, [])

  const bare = useMatches({
    select: (matches) => matches.some((match) => match.staticData.bare),
  })

  useEffect(() => {
    if (!bare) {
      delete document.documentElement.dataset.nav
      delete document.documentElement.dataset.tone
    }
  }, [bare])

  if (bare) {
    return (
      <>
        <Outlet />
        <PageViewTracker />
      </>
    )
  }

  return (
    <div className="relative flex min-h-dvh flex-col">
      <div className="site-aura print:hidden" aria-hidden="true" />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2.5 focus:text-accent-foreground"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="relative z-10 flex-1 pt-16">
        <Outlet />
      </main>
      <Footer />
      <MobileNavDrawer />
      <BackToTop />
      <CommandPalette />
      <PageViewTracker />
      <ScrollRestoration />
    </div>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    // data-film / data-intro / data-nav are set by MODE_SCRIPT before first paint
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Presentation mode decided before paint so the layout never jumps (Engineering §3) */}
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
        <HeadContent />
      </head>
      <body>
        {children}
        {import.meta.env.DEV ? (
          <TanStackDevtools
            config={{ position: 'bottom-right' }}
            plugins={[
              {
                name: 'TanStack Router',
                render: <TanStackRouterDevtoolsPanel />,
              },
            ]}
          />
        ) : null}
        <Analytics />
        <Scripts />
      </body>
    </html>
  )
}
