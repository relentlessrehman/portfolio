import { Link } from '@tanstack/react-router'
import { content } from '#/content'
import { SpaceHero } from '#/components/space-hero'
import type { HeroSocialLink } from '#/components/space-hero'

interface ContactSectionProps {
  onCopyEmail: () => void
  onReturnToOrbit: () => void
}

export function ContactSection({
  onCopyEmail,
  onReturnToOrbit,
}: ContactSectionProps) {
  const github = content.socials.find((s) => s.platform === 'github')?.url
  const linkedin = content.socials.find((s) => s.platform === 'linkedin')?.url

  const socials: HeroSocialLink[] = [
    ...(github
      ? [{ icon: 'github' as const, label: 'GitHub', href: github, external: true }]
      : []),
    ...(linkedin
      ? [
          {
            icon: 'linkedin' as const,
            label: 'LinkedIn',
            href: linkedin,
            external: true,
          },
        ]
      : []),
    { icon: 'resume', label: 'Résumé', href: '/resume' },
    { icon: 'message', label: 'Message', href: '/contact' },
  ]

  return (
    <SpaceHero
      id="contact"
      className="beat"
      headingAs="h2"
      showNav={false}
      showRail={false}
      scrollTo={null}
      linkComponent={Link}
      email={content.profile.email}
      contactTitle="Click to copy email address"
      onContactClick={(e) => {
        e.preventDefault()
        onCopyEmail()
      }}
      secondaryCta={{ label: 'Open contact form', href: '/contact' }}
      socials={socials}
      topAction={{ label: 'Top', onClick: onReturnToOrbit }}
    />
  )
}
