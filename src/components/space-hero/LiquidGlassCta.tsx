import { useEffect, useRef } from 'react'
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
 * Sleek liquid-glass CTA. Sunlight refraction inside the lens tracks pointer
 * movement via direct compositor transform on `.sh-glass__sun` only while hovering
 * (no @property inheritance, no idle loops).
 */
export function LiquidGlassCta({ href, children, onClick, title, className }: Props) {
  const linkRef = useRef<HTMLAnchorElement>(null)
  const sunRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = linkRef.current
    const sun = sunRef.current
    if (!el || !sun) return

    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let raf = 0
    let nx = 0.3
    let ny = 0.4
    let attached = false

    const apply = () => {
      raf = 0
      sun.style.transform = `translate3d(${((nx - 0.3) * 32).toFixed(1)}%, ${((ny - 0.4) * 20).toFixed(1)}%, 0)`
    }
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      nx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
      ny = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
      if (!raf) raf = requestAnimationFrame(apply)
    }
    const onLeave = () => {
      nx = 0.3
      ny = 0.4
      if (!raf) raf = requestAnimationFrame(apply)
    }
    const attach = () => {
      if (attached) return
      attached = true
      el.addEventListener('pointermove', onMove, { passive: true })
      el.addEventListener('pointerleave', onLeave, { passive: true })
    }
    const detach = () => {
      if (!attached) return
      attached = false
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      sun.style.transform = ''
    }
    const sync = () => (mq.matches ? attach() : detach())
    sync()
    mq.addEventListener('change', sync)
    return () => {
      cancelAnimationFrame(raf)
      mq.removeEventListener('change', sync)
      detach()
    }
  }, [])

  return (
    <a
      ref={linkRef}
      href={href}
      title={title}
      onClick={onClick}
      className={['sh-glass', className].filter(Boolean).join(' ')}
    >
      <span className="sh-glass__halo" aria-hidden="true" />
      <span className="sh-glass__body" aria-hidden="true">
        <span className="sh-glass__tint" />
        <span ref={sunRef} className="sh-glass__sun">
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
