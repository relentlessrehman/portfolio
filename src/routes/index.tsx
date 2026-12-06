import { createFileRoute } from '@tanstack/react-router'
import { seoHead } from '#/lib/seo/meta'
import { homePageJsonLd } from '#/lib/seo/jsonld'
import { JsonLd } from '#/components/shared/JsonLd'
import { PortfolioV3 } from '#/features/portfolio-v3/PortfolioV3'

export const Route = createFileRoute('/')({
  staticData: { bare: true },
  head: () => {
    const seo = seoHead({ path: '/' })
    return {
      meta: seo.meta,
      links: [
        ...seo.links,
        {
          rel: 'preload',
          as: 'image',
          href: '/film/hero-portrait-1200.avif',
          type: 'image/avif',
        },
      ],
    }
  },
  component: Home,
})

function Home() {
  return (
    <>
      <JsonLd data={homePageJsonLd()} />
      <PortfolioV3 />
    </>
  )
}
