'use client'

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { cn } from '#/lib/utils'
import type { TubesCursorInstance } from 'threejs-components/build/cursors/tubes1.min.js'

const WARM_PALETTE_SETS: ReadonlyArray<{
  tubes: Array<string>
  lights: Array<string>
}> = [
  {
    tubes: ['#e07a47', '#b45309', '#f5dfd2'],
    lights: ['#f59e0b', '#e07a47', '#fde68a', '#9a3c16'],
  },
  {
    tubes: ['#f59e0b', '#d97706', '#f4f6fb'],
    lights: ['#fbbf24', '#e07a47', '#38bdf8', '#b45309'],
  },
  {
    tubes: ['#c2612d', '#f5dfd2', '#38bdf8'],
    lights: ['#e07a47', '#f4f6fb', '#7dd3fc', '#7c2d12'],
  },
  {
    tubes: ['#d97706', '#9a3c16', '#e2e8f0'],
    lights: ['#fb923c', '#f59e0b', '#f8fafc', '#92400e'],
  },
]

export interface TubesBackgroundProps {
  children?: React.ReactNode
  className?: string
  canvasClassName?: string
  enableClickInteraction?: boolean
  colors?: Array<string>
  lightColors?: Array<string>
  lightIntensity?: number
  bloomStrength?: number
}

/**
 * Interactive WebGL/WebGPU neon-flow background backed by threejs-components.
 * Waits for non-zero visible bounds, recovers cleanly from context loss or resize,
 * and delegates visibility/offscreen pausing to the underlying renderer instead of
 * tearing down and re-binding contexts on the same canvas.
 */
export function TubesBackground({
  children,
  className,
  canvasClassName,
  enableClickInteraction = true,
  colors = ['#e07a47', '#b45309', '#f5dfd2'],
  lightColors = ['#f59e0b', '#e07a47', '#fde68a', '#9a3c16'],
  lightIntensity = 140,
  bloomStrength = 0.65,
}: TubesBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tubesRef = useRef<TubesCursorInstance | null>(null)
  const paletteIdxRef = useRef(0)

  const colorsRef = useRef(colors)
  const lightColorsRef = useRef(lightColors)
  const lightIntensityRef = useRef(lightIntensity)
  colorsRef.current = colors
  lightColorsRef.current = lightColors
  lightIntensityRef.current = lightIntensity

  const [isLoaded, setIsLoaded] = useState(false)
  const [canvasKey, setCanvasKey] = useState(0)
  const reduceMotion = Boolean(useReducedMotion())

  useEffect(() => {
    if (reduceMotion) {
      setIsLoaded(false)
      return
    }

    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    let disposed = false
    let initializing = false
    let instance: TubesCursorInstance | null = null
    let resizeRaf = 0

    const hasValidBounds = () => {
      const rect = container.getBoundingClientRect()
      return rect.width >= 4 && rect.height >= 4
    }

    const syncRendererSize = () => {
      const app = instance
      if (!app?.three || disposed || document.hidden) return
      const rect = container.getBoundingClientRect()
      if (rect.width < 4 || rect.height < 4) return

      const nav = navigator as Navigator & { deviceMemory?: number }
      const isNarrow = window.innerWidth < 1024
      const isLowTier =
        isNarrow ||
        (nav.hardwareConcurrency || 8) <= 4 ||
        (nav.deviceMemory ?? 8) <= 4

      app.three.minPixelRatio = 1
      app.three.maxPixelRatio = isLowTier ? 1 : 1.25
      try {
        app.three.resize()
      } catch {
        // Ignore transient resize errors during rapid viewport changes
      }
    }

    const scheduleResize = () => {
      if (!instance || disposed) return
      if (resizeRaf !== 0) cancelAnimationFrame(resizeRaf)
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0
        syncRendererSize()
      })
    }

    const initTubes = () => {
      if (
        disposed ||
        initializing ||
        instance ||
        document.hidden ||
        !hasValidBounds()
      ) {
        return
      }
      initializing = true

      void import('threejs-components/build/cursors/tubes1.min.js')
        .then((mod) => {
          initializing = false
          if (disposed || !canvasRef.current || canvasRef.current !== canvas) {
            return
          }
          if (!hasValidBounds()) {
            return
          }

          const TubesCursor = mod.default
          const nav = navigator as Navigator & { deviceMemory?: number }
          const isLowEnd =
            window.innerWidth < 1024 ||
            (nav.hardwareConcurrency || 8) <= 4 ||
            (nav.deviceMemory ?? 8) <= 4

          const app = TubesCursor(canvas, {
            bloom: isLowEnd
              ? false
              : {
                  threshold: 0.05,
                  strength: bloomStrength,
                  radius: 0.42,
                },
            tubes: {
              colors: colorsRef.current,
              lights: {
                intensity: lightIntensityRef.current,
                colors: lightColorsRef.current,
              },
            },
          })

          // Preserve vertical touch scrolling over the hero canvas
          canvas.style.touchAction = 'pan-y'

          instance = app
          tubesRef.current = app
          syncRendererSize()
          setIsLoaded(true)
        })
        .catch(() => {
          initializing = false
          if (!disposed) setIsLoaded(false)
        })
    }

    const onContextLost = (e: Event) => {
      e.preventDefault()
      setIsLoaded(false)
    }

    const onContextRestored = () => {
      if (disposed) return
      setCanvasKey((k) => k + 1)
    }

    const onVisibility = () => {
      if (document.hidden) return
      if (!instance) {
        initTubes()
      } else {
        scheduleResize()
      }
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (!instance) {
              initTubes()
            } else {
              scheduleResize()
            }
          })
        : null
    resizeObserver?.observe(container)

    canvas.addEventListener('webglcontextlost', onContextLost)
    canvas.addEventListener('webglcontextrestored', onContextRestored)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('resize', scheduleResize, { passive: true })
    window.addEventListener('orientationchange', scheduleResize, {
      passive: true,
    })
    window.visualViewport?.addEventListener('resize', scheduleResize)

    const startRaf = requestAnimationFrame(() => {
      initTubes()
    })

    return () => {
      disposed = true
      cancelAnimationFrame(startRaf)
      if (resizeRaf !== 0) cancelAnimationFrame(resizeRaf)
      resizeObserver?.disconnect()
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', scheduleResize)
      window.removeEventListener('orientationchange', scheduleResize)
      window.visualViewport?.removeEventListener('resize', scheduleResize)
      tubesRef.current = null
      if (instance) {
        try {
          instance.dispose()
        } catch {
          // Ignore disposal errors during teardown
        }
        instance = null
      }
    }
  }, [reduceMotion, bloomStrength, canvasKey])

  // Apply updated color props in-place without destroying WebGL/WebGPU state
  useEffect(() => {
    const tubes = tubesRef.current?.tubes
    if (!tubes) return
    tubes.setColors(colors)
    tubes.setLightsColors(lightColors)
    tubes.setLightsIntensity?.(lightIntensity)
  }, [colors, lightColors, lightIntensity])

  const handleClick = () => {
    if (!enableClickInteraction || !tubesRef.current?.tubes) return
    paletteIdxRef.current =
      (paletteIdxRef.current + 1) % WARM_PALETTE_SETS.length
    const next = WARM_PALETTE_SETS.at(paletteIdxRef.current)
    if (!next) return
    tubesRef.current.tubes.setColors(next.tubes)
    tubesRef.current.tubes.setLightsColors(next.lights)
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative h-full w-full overflow-hidden touch-pan-y',
        className,
      )}
      onClick={handleClick}
    >
      <canvas
        key={canvasKey}
        ref={canvasRef}
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 block h-full w-full transition-opacity duration-700',
          isLoaded && !reduceMotion ? 'opacity-75' : 'opacity-0',
          canvasClassName,
        )}
      />
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  )
}

export default TubesBackground
