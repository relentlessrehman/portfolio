import type { MouseEventHandler, ReactNode } from 'react'
import { IconMail } from './icons'

interface Props {
  href: string
  children: ReactNode
  onClick?: MouseEventHandler<HTMLAnchorElement>
  title?: string
  className?: string
}

/**
 * Pure CSS liquid-glass CTA. Uses layered static gradients and lightweight
 * CSS hover/active transitions with zero JavaScript pointer listeners or rAF loops.
 */
export function LiquidGlassCta({ href, children, onClick, title, className }: Props) {
  return (
    <a
      href={href}
      title={title}
      onClick={onClick}
      className={['sh-glass', className].filter(Boolean).join(' ')}
    >
      <span className="sh-glass__halo" aria-hidden="true" />
      <span className="sh-glass__body" aria-hidden="true">
        <span className="sh-glass__tint" />
        <span className="sh-glass__sun">
          <span className="sh-glass__core" />
          <span className="sh-glass__beam" />
        </span>
        <span className="sh-glass__caustic" />
        <span className="sh-glass__sheen" />
      </span>
      <span className="sh-glass__rim" aria-hidden="true" />
      <span className="sh-glass__rim sh-glass__rim--inner" aria-hidden="true" />
      <span className="sh-glass__label">
        <IconMail className="sh-glass__icon" />
        <span>{children}</span>
      </span>
    </a>
  )
}
