import { motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { durations, easeFluid, revealOffset } from './config'
import type { ReactNode } from 'react'

interface RevealProps {
  children: ReactNode
  /** Stagger entrance by this many seconds (e.g. index * 0.06) */
  delay?: number
  className?: string
}

/**
 * Progressive scroll-reveal entrance.
 * Server-rendered HTML and above-the-fold elements remain immediately visible
 * (opacity: 1) so LCP and crawlers are never blocked; below-the-fold sections
 * gently glide into view after client mount.
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const reducedMotion = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '40px 0px' })
  const [belowFold, setBelowFold] = useState(false)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion) return
    const rect = el.getBoundingClientRect()
    if (rect.top >= window.innerHeight) {
      setBelowFold(true)
      setVisible(false)
    }
  }, [reducedMotion])

  useEffect(() => {
    if (inView) {
      setVisible(true)
    }
  }, [inView])

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={false}
      animate={
        belowFold && !visible && !reducedMotion
          ? { opacity: 0, y: revealOffset }
          : { opacity: 1, y: 0 }
      }
      transition={{ duration: durations.reveal, ease: easeFluid, delay }}
    >
      {children}
    </motion.div>
  )
}
