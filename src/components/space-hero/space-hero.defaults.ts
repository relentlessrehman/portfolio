import type { SpaceHeroProps } from './space-hero.types'

/**
 * Defaults mirror the supplied reference. Anything marked PLACEHOLDER must be
 * replaced with the portfolio's real routes / URLs when integrating – they were
 * deliberately NOT invented here.
 */
export const HERO_EMAIL = 'relentlessrehman@gmail.com'

export const heroDefaults = {
  brand: { name: 'Abdul Rehman', href: '/' },
  showNav: true,
  nav: [
    { label: 'Projects', href: '/projects' }, // PLACEHOLDER route
    { label: 'Writing', href: '/writing' }, // PLACEHOLDER route
    { label: 'About', href: '/about' }, // PLACEHOLDER route
    { label: 'Skills', href: '/skills' }, // PLACEHOLDER route
    { label: 'Timeline', href: '/timeline' }, // PLACEHOLDER route
    { label: 'Résumé', href: '/resume' }, // PLACEHOLDER route
  ],
  activeNavHref: '/projects',
  navCta: { label: 'Contact', href: '#contact' },
  eyebrow: ['Products', 'Systems', 'Engineering'],
  headline: { lead: 'Let’s build something', accent: 'meaningful.' },
  description:
    'I’m interested in software engineering opportunities, challenging technical problems, and collaborations with people building ambitious products.',
  email: HERO_EMAIL,
  secondaryCta: { label: 'Open contact section', href: '#contact' },
  socials: [
    { icon: 'github', label: 'GitHub', href: 'https://github.com/rehmanoncloud9', external: true },
    { icon: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/arehman-builds', external: true },
    { icon: 'resume', label: 'Résumé', href: '/resume' },
    { icon: 'message', label: 'Message', href: '/contact' },
  ],
  sections: [
    { label: 'Introduction', href: '#top', targetId: 'top' },
    { label: 'Projects', href: '#projects', targetId: 'projects' },
    { label: 'Writing', href: '#writing', targetId: 'writing' },
    { label: 'About', href: '#about', targetId: 'about' },
    { label: 'Skills', href: '#skills', targetId: 'skills' },
  ],
  scrollTo: { label: 'Scroll to explore', href: '#projects' },
} satisfies SpaceHeroProps
