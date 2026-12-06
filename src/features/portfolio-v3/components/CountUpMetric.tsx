import { useEffect, useRef, useState } from 'react'

interface CountUpMetricProps {
  value: number
  suffix?: string
  reducedMotion: boolean
}

export function CountUpMetric({
  value,
  suffix = '',
  reducedMotion,
}: CountUpMetricProps) {
  const spanRef = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(
    reducedMotion ? `${value.toLocaleString()}${suffix}` : '0',
  )

  useEffect(() => {
    if (reducedMotion) {
      setDisplay(`${value.toLocaleString()}${suffix}`)
      return
    }

    const el = spanRef.current
    const beat = el?.closest('.beat')
    if (!beat) return

    let rafId = 0
    let started = false

    const start = () => {
      if (started) return
      started = true
      const t0 = performance.now()
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / 1400)
        const eased = 1 - Math.pow(1 - p, 3)
        setDisplay(
          `${Math.round(value * eased).toLocaleString()}${p === 1 ? suffix : ''}`,
        )
        if (p < 1) {
          rafId = requestAnimationFrame(step)
        }
      }
      rafId = requestAnimationFrame(step)
    }

    if (beat.classList.contains('on')) {
      start()
    } else {
      beat.addEventListener('v3:reveal', start, { once: true })
    }

    return () => {
      cancelAnimationFrame(rafId)
      beat.removeEventListener('v3:reveal', start)
    }
  }, [reducedMotion, suffix, value])

  return <span ref={spanRef}>{display}</span>
}
