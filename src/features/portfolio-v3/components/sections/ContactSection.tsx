import { Link } from '@tanstack/react-router'
import { content } from '#/content'
import { SplitHeading } from '../SplitHeading'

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

  return (
    <section className="beat s3 hero-center" id="contact">
      <div className="v3-wrap v3-hero-stage">
        <SplitHeading size="lg" text="Let’s build something meaningful." />
        <p className="v3-hero-sub r" style={{ ['--d' as string]: '0.22s' }}>
          I’m interested in software engineering opportunities, challenging
          technical problems, and collaborations with people building ambitious
          products.
        </p>

        <div className="r" style={{ ['--d' as string]: '0.3s' }}>
          <button
            className="v3-email-display"
            id="copy-email"
            type="button"
            onClick={onCopyEmail}
            title="Click to copy email address"
          >
            {content.profile.email}
          </button>
        </div>

        <nav
          className="v3-contact-links r"
          aria-label="Contact and profile links"
          style={{ ['--d' as string]: '0.38s' }}
        >
          <Link to="/contact">Message</Link>
          {github ? (
            <a href={github} target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
          ) : null}
          {linkedin ? (
            <a href={linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn ↗
            </a>
          ) : null}
          <Link to="/resume">Résumé</Link>
          <button id="back-top" type="button" onClick={onReturnToOrbit}>
            Top ↑
          </button>
        </nav>
      </div>
    </section>
  )
}
