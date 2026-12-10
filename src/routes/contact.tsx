import { createFileRoute } from '@tanstack/react-router'
import { Mail } from 'lucide-react'
import { content, featuredSocials } from '#/content'
import { seoHead } from '#/lib/seo/meta'
import { webPageJsonLd } from '#/lib/seo/jsonld'
import { JsonLd } from '#/components/shared/JsonLd'
import { Breadcrumbs } from '#/components/shared/Breadcrumbs'
import { Container } from '#/components/shared/Container'
import { SectionHeader } from '#/components/shared/SectionHeader'
import { CopyButton } from '#/components/shared/CopyButton'
import { buttonVariants } from '#/components/ui/button'
import { ContactForm } from '#/features/contact/components/ContactForm'

export const Route = createFileRoute('/contact')({
  head: () =>
    seoHead({
      title: 'Contact',
      description: `Contact ${content.profile.name}, Founder & CEO of Stayza and NUST computer science student. ${content.profile.availability.label}. Email or send a message here.`,
      path: '/contact',
    }),
  component: ContactPage,
})

function ContactPage() {
  const { profile } = content
  const nonEmailSocials = featuredSocials.filter(
    (link) => link.platform !== 'email',
  )

  return (
    <Container className="py-section-sm">
      <div className="mb-8 print:hidden">
        <Breadcrumbs
          items={[{ name: 'Home', path: '/' }, { name: 'Contact' }]}
        />
      </div>
      <JsonLd
        data={webPageJsonLd({
          path: '/contact',
          name: `Contact ${profile.name}`,
          description: `${profile.availability.label}.`,
          type: 'ContactPage',
        })}
      />
      <SectionHeader
        as="h1"
        eyebrow="Contact"
        title="Let's build something worthwhile."
        description={`${profile.availability.label}. If you are hiring engineers who own architecture, implementation, and shipping end to end, my inbox is open.`}
      />

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <a
          href={`mailto:${profile.email}`}
          className={buttonVariants({ variant: 'primary', size: 'lg' })}
        >
          <Mail aria-hidden />
          {profile.email}
        </a>
        <CopyButton value={profile.email} label="Copy email address" />
      </div>

      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
        {nonEmailSocials.map((link) => (
          <li key={link.platform}>
            <a
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="nav-label text-muted-foreground transition-colors hover:text-accent"
            >
              {link.label} ↗
            </a>
          </li>
        ))}
      </ul>

      <section
        aria-labelledby="message-title"
        className="mt-14 max-w-xl border-t border-hairline pt-10"
      >
        <h2
          id="message-title"
          className="nav-label mb-6 text-subtle-foreground"
        >
          Or send a message
        </h2>
        <ContactForm />
      </section>
    </Container>
  )
}
