import { createFileRoute } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { content } from '#/content'
import { seoHead } from '#/lib/seo/meta'
import { webPageJsonLd } from '#/lib/seo/jsonld'
import { JsonLd } from '#/components/shared/JsonLd'
import { Breadcrumbs } from '#/components/shared/Breadcrumbs'
import { Container } from '#/components/shared/Container'
import { SectionHeader } from '#/components/shared/SectionHeader'
import { Reveal } from '#/components/motion/Reveal'

export const Route = createFileRoute('/uses')({
  head: () =>
    seoHead({
      title: 'Uses',
      description:
        'The tools, languages, and stack Abdul Rehman uses to build and ship software.',
      path: '/uses',
    }),
  component: UsesPage,
})

function UsesPage() {
  return (
    <Container className="py-section-sm">
      <div className="mb-8 print:hidden">
        <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Uses' }]} />
      </div>
      <JsonLd
        data={webPageJsonLd({
          path: '/uses',
          name: 'Uses & Production Stack — Abdul Rehman',
          description:
            'The tools, languages, and stack Abdul Rehman uses to build and ship software.',
        })}
      />
      <SectionHeader
        as="h1"
        eyebrow="Uses"
        title="Tools & production stack"
        description="What I build and ship with every day across web, systems, and mobile."
      />

      <div className="space-y-10">
        {content.uses.map((category, index) => (
          <Reveal key={category.id} delay={index * 0.06}>
            <section>
              <h2 className="mb-4 font-mono text-[11px] tracking-[0.14em] text-accent uppercase">
                {category.title}
              </h2>
              <ul className="divide-y divide-border rounded-2xl border border-border bg-[#0c101d]/75">
                {category.items.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-baseline justify-between gap-4 p-4"
                  >
                    <div>
                      <span className="font-display text-body font-medium text-foreground">
                        {item.name}
                      </span>
                      {item.note ? (
                        <span className="ml-3 text-small text-muted-foreground">
                          {item.note}
                        </span>
                      ) : null}
                    </div>
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 font-mono text-[11.5px] text-accent hover:underline"
                      >
                        Visit
                        <ArrowUpRight className="size-3.5" aria-hidden />
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>
        ))}
      </div>
    </Container>
  )
}
