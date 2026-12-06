import { Link, createFileRoute } from '@tanstack/react-router'
import { Download, ExternalLink } from 'lucide-react'
import { content } from '#/content'
import { seoHead } from '#/lib/seo/meta'
import { webPageJsonLd } from '#/lib/seo/jsonld'
import { formatDate } from '#/lib/dates'
import { JsonLd } from '#/components/shared/JsonLd'
import { Breadcrumbs } from '#/components/shared/Breadcrumbs'
import { Container } from '#/components/shared/Container'
import { SectionHeader } from '#/components/shared/SectionHeader'
import { Button } from '#/components/ui/button'

export const Route = createFileRoute('/resume')({
  head: () =>
    seoHead({
      title: 'Résumé',
      description: `${content.profile.name}'s résumé: Founder & CEO of Stayza, Full-Stack & Systems Engineer at NUST SEECS.`,
      path: '/resume',
      noIndex: content.resume.versions.length === 0,
    }),
  component: ResumePage,
})

const HIGHLIGHTS = [
  { label: 'Education', value: 'NUST SEECS CS ’29' },
  { label: 'Flagship', value: 'Founder & CEO, Stayza' },
  { label: 'Production Commits', value: '800+ on stayza.pk' },
  { label: 'GitHub', value: '15 Public Repositories' },
] as const

function ResumePage() {
  const pdf = content.resume.versions.find((v) => v.id === 'pdf')
  const styled = content.resume.versions.find((v) => v.id === 'html')

  return (
    <Container className="py-section-sm">
      <div className="mb-8 print:hidden">
        <Breadcrumbs
          items={[{ name: 'Home', path: '/' }, { name: 'Résumé' }]}
        />
      </div>
      <JsonLd
        data={webPageJsonLd({
          path: '/resume',
          name: `Résumé — ${content.profile.name}`,
          description: `${content.profile.name}'s résumé: Founder & CEO of Stayza, Full-Stack & Systems Engineer at NUST SEECS.`,
        })}
      />
      <SectionHeader
        as="h1"
        eyebrow="Résumé"
        title="Curriculum Vitae"
        description={content.profile.shortBio}
      />

      <dl className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {HIGHLIGHTS.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-border bg-[#0c101d]/75 p-4"
          >
            <dt className="font-mono text-[10.5px] tracking-[0.1em] text-subtle-foreground uppercase">
              {item.label}
            </dt>
            <dd className="mt-1.5 font-display text-body font-semibold text-foreground">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>

      {pdf || styled ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {pdf ? (
            <div className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-[#0c101d]/75 p-6">
              <a href={pdf.url} download>
                <Button type="button">
                  <Download className="size-4" aria-hidden /> Download Résumé
                  (PDF)
                </Button>
              </a>
              {pdf.note ? (
                <p className="text-small text-muted-foreground">{pdf.note}</p>
              ) : null}
            </div>
          ) : null}
          {styled ? (
            <div className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-[#0c101d]/75 p-6">
              <a href={styled.url} target="_blank" rel="noopener noreferrer">
                <Button type="button" variant="secondary">
                  <ExternalLink className="size-4" aria-hidden /> Open Styled
                  Web Résumé
                </Button>
              </a>
              {styled.note ? (
                <p className="text-small text-muted-foreground">
                  {styled.note}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-[#0c101d]/75 p-10 text-center">
          <p className="text-body-lg text-muted-foreground">
            No résumé uploaded yet. Reach out directly and I will send one over.
          </p>
          <a
            href={`mailto:${content.profile.email}`}
            className="mt-3 inline-block text-body text-accent hover:underline"
          >
            {content.profile.email}
          </a>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
        {content.resume.updatedAt ? (
          <p className="font-mono text-[11.5px] text-subtle-foreground">
            Last updated {formatDate(content.resume.updatedAt)}
          </p>
        ) : (
          <span />
        )}
        <div className="flex flex-wrap gap-4 font-mono text-[11.5px]">
          <Link to="/projects" className="text-accent hover:underline">
            Explore case studies →
          </Link>
          <Link to="/experience" className="text-accent hover:underline">
            Experience &amp; leadership →
          </Link>
        </div>
      </div>
    </Container>
  )
}
