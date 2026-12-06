import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'

/**
 * Thin page-scroll progress hairline fixed to the top of the viewport.
 */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll()
  const reducedMotion = useReducedMotion()
  const scaleX = useTransform(scrollYProgress, (v) => v)

  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 z-[55] h-[2px] origin-left bg-gradient-to-r from-accent-2 to-accent shadow-[0_0_12px_rgba(56,189,248,0.55)] print:hidden"
      style={{
        scaleX: reducedMotion ? scaleX : scrollYProgress,
        transition: reducedMotion ? 'none' : undefined,
      }}
    />
  )
}
