import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import type { StageSyncState } from '#/components/three/types'
import { BEATS, CHAPTERS } from '#/features/portfolio-v3/config/chapters'

export const OVERSCROLL_MAX_PULL = 110
export const OVERSCROLL_RESISTANCE = 240
export const OVERSCROLL_SPRING_STIFFNESS = 320
export const OVERSCROLL_SPRING_DAMPING = 32
export const OVERSCROLL_SPRING_MASS = 1

export function damp(a: number, b: number, lambda: number, dt: number): number {
  return a + (b - a) * (1 - Math.exp(-lambda * dt))
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v))
}

export function computeSmartStepBeat(
  currentBeat: number,
  direction: number,
  totalBeats: number,
): number {
  if (totalBeats <= 0) return 0
  const step = direction === 0 ? 0 : Math.sign(direction)
  return clamp(currentBeat + step, 0, totalBeats - 1)
}

export function computeBeatAnchorY(
  beatTop: number,
  beatHeight: number,
  viewportHeight: number,
  direction: number,
): number {
  if (beatHeight <= viewportHeight + 24) {
    return beatTop
  }
  if (direction < 0) {
    return Math.max(beatTop, beatTop + beatHeight - viewportHeight)
  }
  return beatTop
}

export function computeRubberBandPull(
  overscrollY: number,
  maxPull = OVERSCROLL_MAX_PULL,
  resistance = OVERSCROLL_RESISTANCE,
): number {
  if (overscrollY === 0) return 0
  return (
    Math.sign(overscrollY) *
    maxPull *
    (1 - Math.exp(-Math.abs(overscrollY) / resistance))
  )
}

export function invertRubberBandPull(
  pull: number,
  maxPull = OVERSCROLL_MAX_PULL,
  resistance = OVERSCROLL_RESISTANCE,
): number {
  if (pull === 0) return 0
  const ratio = Math.min(0.985, Math.abs(pull) / maxPull)
  return -Math.sign(pull) * resistance * Math.log(1 - ratio)
}

export function stepOverscrollSpring(
  y: number,
  vel: number,
  dt: number,
  stiffness = OVERSCROLL_SPRING_STIFFNESS,
  damping = OVERSCROLL_SPRING_DAMPING,
  mass = OVERSCROLL_SPRING_MASS,
): { y: number; vel: number; settled: boolean } {
  const safeDt = Math.min(dt, 0.032)
  const subSteps = 2
  const h = safeDt / subSteps
  let nextY = y
  let nextVel = vel

  for (let i = 0; i < subSteps; i++) {
    const force = -stiffness * nextY - damping * nextVel
    const accel = force / mass
    nextVel += accel * h
    const prevY = nextY
    nextY += nextVel * h

    if (prevY !== 0 && Math.sign(prevY) !== Math.sign(nextY)) {
      nextY = 0
      nextVel = 0
      break
    }
  }

  const settled = Math.abs(nextY) < 0.08 && Math.abs(nextVel) < 0.5
  if (settled) {
    return { y: 0, vel: 0, settled: true }
  }
  return { y: nextY, vel: nextVel, settled: false }
}

interface BeatMetric {
  id: string
  el: HTMLElement
  top: number
  height: number
}

interface ParallaxMetric {
  el: HTMLElement
  centerY: number
  factor: number
}

interface UseFluidScrollOptions {
  mainRef: RefObject<HTMLElement | null>
  progBarRef: RefObject<HTMLDivElement | null>
  dockPctRef: RefObject<HTMLSpanElement | null>
  stageRef: RefObject<StageSyncState>
  cmdOpenRef: RefObject<boolean>
  onBeatActivate: (beatIndex: number) => void
  onToast: (message: string) => void
}

function isInteractiveInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    tag === 'BUTTON' ||
    tag === 'A' ||
    target.isContentEditable
  )
}

function readScrollTop(): number {
  return window.scrollY || document.documentElement.scrollTop || 0
}

function readViewportHeight(): number {
  return (
    window.visualViewport?.height ||
    window.innerHeight ||
    document.documentElement.clientHeight ||
    1
  )
}

function readMaxScroll(): number {
  const scrollH = Math.max(
    document.documentElement.scrollHeight,
    document.body.scrollHeight || 0,
  )
  return Math.max(1, scrollH - readViewportHeight())
}

export function useFluidScroll({
  mainRef,
  progBarRef,
  dockPctRef,
  stageRef,
  cmdOpenRef,
  onBeatActivate,
  onToast,
}: UseFluidScrollOptions) {
  const [reducedMotion, setReducedMotion] = useState(false)
  const [smoothEnabled, setSmoothEnabled] = useState(true)
  const [autoCruise, setAutoCruise] = useState(false)
  const [activeBeat, setActiveBeat] = useState(0)
  const [activeChapterIndex, setActiveChapterIndex] = useState(0)

  const smoothRef = useRef(true)
  const cruiseRef = useRef(false)
  const reducedRef = useRef(false)

  // Programmatic glide state (only active during jumps/auto-cruise; never hijacks user wheel/touch/scrollbar)
  const programmaticRef = useRef(false)
  const glideYRef = useRef(0)
  const glideTargetYRef = useRef(0)
  const lastProgrammaticSetYRef = useRef<number | null>(null)
  const prevScrollYRef = useRef(0)
  const scrollVelRef = useRef(0)
  const curBeatRef = useRef(-1)
  const wakeLoopRef = useRef<() => void>(() => {})

  const onBeatActivateRef = useRef(onBeatActivate)
  const onToastRef = useRef(onToast)
  onBeatActivateRef.current = onBeatActivate
  onToastRef.current = onToast

  const cancelProgrammaticScroll = useCallback(() => {
    programmaticRef.current = false
    lastProgrammaticSetYRef.current = null
    if (cruiseRef.current) {
      cruiseRef.current = false
      setAutoCruise(false)
    }
  }, [])

  const scrollToY = useCallback(
    (y: number) => {
      const clamped = clamp(y, 0, readMaxScroll())
      if (reducedRef.current || !smoothRef.current) {
        cancelProgrammaticScroll()
        window.scrollTo({ top: clamped, behavior: 'auto' })
        return
      }
      if (cruiseRef.current) {
        cruiseRef.current = false
        setAutoCruise(false)
      }
      const startY = readScrollTop()
      glideYRef.current = startY
      glideTargetYRef.current = clamped
      lastProgrammaticSetYRef.current = startY
      programmaticRef.current = true
      wakeLoopRef.current()
    },
    [cancelProgrammaticScroll],
  )

  const scrollToBeat = useCallback(
    (idx: number) => {
      const clamped = clamp(idx, 0, BEATS.length - 1)
      const beatConfig = BEATS[clamped]
      const el = document.getElementById(beatConfig.id)
      if (!el) return
      const top = Math.round(el.getBoundingClientRect().top + readScrollTop())
      scrollToY(top)
    },
    [scrollToY],
  )

  const scrollToTop = useCallback(() => {
    scrollToBeat(0)
  }, [scrollToBeat])

  const stepBeat = useCallback(
    (delta: -1 | 1) => {
      const cur = Math.max(0, curBeatRef.current)
      scrollToBeat(cur + delta)
    },
    [scrollToBeat],
  )

  const toggleSmooth = useCallback(() => {
    if (reducedRef.current) {
      onToastRef.current('Reduced motion active')
      return
    }
    const next = !smoothRef.current
    smoothRef.current = next
    setSmoothEnabled(next)
    if (!next) {
      cancelProgrammaticScroll()
    }
    onToastRef.current(
      next ? 'Smooth chapter jumps on' : 'Instant chapter jumps active',
    )
  }, [cancelProgrammaticScroll])

  const toggleCruise = useCallback(() => {
    if (reducedRef.current) {
      onToastRef.current('Auto-cruise paused under reduced motion')
      return
    }
    const next = !cruiseRef.current
    if (next) {
      const mS = readMaxScroll()
      if (readScrollTop() >= mS - 10) {
        window.scrollTo(0, 0)
        glideYRef.current = 0
      } else {
        glideYRef.current = readScrollTop()
      }
      glideTargetYRef.current = mS
      lastProgrammaticSetYRef.current = glideYRef.current
      programmaticRef.current = false
    } else {
      lastProgrammaticSetYRef.current = null
    }
    cruiseRef.current = next
    setAutoCruise(next)
    if (next) wakeLoopRef.current()
    onToastRef.current(
      next ? 'Guided cruise started · scroll to pause' : 'Guided cruise paused',
    )
  }, [])

  useEffect(() => {
    const mediaMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mediaFine = window.matchMedia('(hover: hover) and (pointer: fine)')

    const beatElements = BEATS.map((b) => document.getElementById(b.id)).filter(
      (el): el is HTMLElement => el !== null,
    )
    const pxElements = Array.from(
      document.querySelectorAll<HTMLElement>('[data-px]'),
    )

    let beatMetrics: Array<BeatMetric> = []
    let pxMetrics: Array<ParallaxMetric> = []
    let cachedVh = readViewportHeight()
    let cachedMaxScroll = readMaxScroll()
    let isFinePointer = mediaFine.matches
    let lastPctDisplay = -1
    const revealedSet = new WeakSet<HTMLElement>()

    const revealBeat = (el: HTMLElement) => {
      if (revealedSet.has(el)) return
      revealedSet.add(el)
      el.classList.add('on')
      el.dispatchEvent(new CustomEvent('v3:reveal'))
    }

    const syncPreferences = () => {
      const isReduced = mediaMotion.matches
      isFinePointer = mediaFine.matches
      reducedRef.current = isReduced
      setReducedMotion(isReduced)
      stageRef.current.reducedMotion = isReduced

      if (isReduced) {
        smoothRef.current = false
        setSmoothEnabled(false)
        cancelProgrammaticScroll()
        stageRef.current.overscrollPull = 0
        for (const el of beatElements) revealBeat(el)
        for (const el of pxElements) {
          el.style.transform = ''
        }
      } else {
        smoothRef.current = true
        setSmoothEnabled(true)
      }
    }

    const applyBeatTheme = (i: number, forceVars = false) => {
      if (i < 0 || i >= BEATS.length) return
      const changed = i !== curBeatRef.current
      if (!changed && !forceVars) return
      curBeatRef.current = i
      if (changed) {
        setActiveBeat(i)
        let chIdx = 0
        for (let k = 0; k < CHAPTERS.length; k++) {
          if (CHAPTERS[k].beatIndex <= i) chIdx = k
        }
        setActiveChapterIndex(chIdx)
        onBeatActivateRef.current(i)
      }

      const beat = BEATS[i]
      stageRef.current.ac = beat.ac
      stageRef.current.ac2 = beat.ac2
      stageRef.current.fg = beat.fg
      stageRef.current.scene = beat.scene
      stageRef.current.pose = beat.pose

      const targetEl = beatMetrics.at(i)?.el
      if (targetEl) revealBeat(targetEl)
    }

    const syncScrollState = (dt: number) => {
      const scrollTopNow = clamp(readScrollTop(), 0, cachedMaxScroll)
      const pct = clamp(scrollTopNow / cachedMaxScroll, 0, 1)

      scrollVelRef.current = damp(
        scrollVelRef.current,
        (scrollTopNow - prevScrollYRef.current) / Math.max(0.008, dt),
        10,
        dt,
      )
      prevScrollYRef.current = scrollTopNow

      if (progBarRef.current) {
        progBarRef.current.style.transform = `scaleX(${pct.toFixed(4)})`
      }
      const pctRound = Math.round(pct * 100)
      if (dockPctRef.current && pctRound !== lastPctDisplay) {
        lastPctDisplay = pctRound
        dockPctRef.current.textContent = `${pctRound}%`
      }

      let active = 0
      if (scrollTopNow <= 4) {
        active = 0
      } else if (scrollTopNow >= cachedMaxScroll - 4) {
        active = Math.max(0, beatMetrics.length - 1)
      } else {
        const midY = scrollTopNow + cachedVh * 0.45
        for (let bi = 0; bi < beatMetrics.length; bi++) {
          if (beatMetrics[bi].top <= midY) active = bi
        }
      }

      applyBeatTheme(active)

      // Fallback visibility guard for fast jumps, resizes, or very tall sections
      const viewTop = scrollTopNow - cachedVh * 0.1
      const viewBottom = scrollTopNow + cachedVh * 1.1
      for (const bm of beatMetrics) {
        if (bm.top <= viewBottom && bm.top + bm.height >= viewTop) {
          revealBeat(bm.el)
        }
      }

      const ab = beatMetrics.at(active)
      const bProg = ab
        ? clamp(
            (scrollTopNow + cachedVh * 0.45 - ab.top) / Math.max(1, ab.height),
            0,
            1,
          )
        : 0

      stageRef.current.progress = pct
      stageRef.current.beatProgress = bProg
      stageRef.current.scrollY = scrollTopNow
      stageRef.current.scrollVel = scrollVelRef.current
      stageRef.current.overscrollPull = 0

      if (!reducedRef.current && isFinePointer) {
        const viewCenter = scrollTopNow + cachedVh * 0.5
        for (const px of pxMetrics) {
          const shift = clamp((px.centerY - viewCenter) * -px.factor, -36, 36)
          px.el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`
        }
      } else {
        for (const px of pxMetrics) {
          if (px.el.style.transform) px.el.style.transform = ''
        }
      }
    }

    const measureLayout = () => {
      cachedVh = readViewportHeight()
      cachedMaxScroll = readMaxScroll()
      const scrollTopNow = readScrollTop()

      beatMetrics = beatElements.map((el) => {
        const rect = el.getBoundingClientRect()
        return {
          id: el.id,
          el,
          top: rect.top + scrollTopNow,
          height: rect.height,
        }
      })

      pxMetrics = pxElements.map((el) => {
        const prevTransform = el.style.transform
        el.style.transform = ''
        const rect = el.getBoundingClientRect()
        el.style.transform = prevTransform
        return {
          el,
          centerY: rect.top + scrollTopNow + rect.height * 0.5,
          factor: Number(el.dataset.px || '0'),
        }
      })

      // Keep active programmatic jump bounded after viewport height changes
      if (programmaticRef.current) {
        glideTargetYRef.current = clamp(
          glideTargetYRef.current,
          0,
          cachedMaxScroll,
        )
      }

      syncScrollState(0.016)
      applyBeatTheme(Math.max(0, curBeatRef.current), true)
    }

    // Clear any leftover transform from older versions
    if (mainRef.current) {
      mainRef.current.style.transform = ''
      mainRef.current.style.willChange = ''
    }

    prevScrollYRef.current = readScrollTop()
    syncPreferences()
    measureLayout()

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target instanceof HTMLElement) {
            revealBeat(entry.target)
          }
        }
      },
      { threshold: 0, rootMargin: '8% 0px -4% 0px' },
    )
    for (const el of beatElements) io.observe(el)

    let resizeRaf = 0
    const scheduleMeasure = () => {
      if (resizeRaf !== 0) cancelAnimationFrame(resizeRaf)
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0
        measureLayout()
      })
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(scheduleMeasure)
        : null
    resizeObserver?.observe(document.documentElement)
    if (mainRef.current) {
      resizeObserver?.observe(mainRef.current)
    }
    if ('fonts' in document) {
      void document.fonts.ready.then(scheduleMeasure)
    }

    let rafId = 0
    let lastFrame = performance.now()
    let idleFrames = 0

    const wakeLoop = () => {
      idleFrames = 0
      if (document.hidden || rafId !== 0) return
      lastFrame = performance.now()
      rafId = requestAnimationFrame(tick)
    }
    wakeLoopRef.current = wakeLoop

    const handleUserInterrupt = () => {
      cancelProgrammaticScroll()
      wakeLoop()
    }

    const handleScroll = () => {
      const actualY = readScrollTop()
      if (
        (programmaticRef.current || cruiseRef.current) &&
        lastProgrammaticSetYRef.current !== null &&
        Math.abs(actualY - lastProgrammaticSetYRef.current) > 14
      ) {
        // External scroll (scrollbar drag, Home/End, Ctrl+F, browser jump) takes immediate priority
        cancelProgrammaticScroll()
      }
      syncScrollState(0.016)
      wakeLoop()
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (cmdOpenRef.current) return
      if (isInteractiveInput(e.target)) return
      if (e.key === 'j' || e.key === 'J') {
        e.preventDefault()
        stepBeat(1)
        wakeLoop()
      } else if (e.key === 'k' || e.key === 'K') {
        e.preventDefault()
        stepBeat(-1)
        wakeLoop()
      } else if (e.key === ' ') {
        e.preventDefault()
        toggleCruise()
        wakeLoop()
      } else if (
        e.key === 'PageUp' ||
        e.key === 'PageDown' ||
        e.key === 'Home' ||
        e.key === 'End' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown'
      ) {
        cancelProgrammaticScroll()
        wakeLoop()
      }
    }

    const handleMediaChange = () => {
      syncPreferences()
      scheduleMeasure()
    }

    window.addEventListener('resize', scheduleMeasure, { passive: true })
    window.addEventListener('orientationchange', scheduleMeasure, {
      passive: true,
    })
    window.addEventListener('load', scheduleMeasure, { passive: true })
    window.visualViewport?.addEventListener('resize', scheduleMeasure)
    window.addEventListener('wheel', handleUserInterrupt, { passive: true })
    window.addEventListener('touchstart', handleUserInterrupt, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('keydown', handleKeyDown)
    mediaMotion.addEventListener('change', handleMediaChange)
    mediaFine.addEventListener('change', handleMediaChange)

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = 0
        return
      }
      const dt = Math.min(0.08, Math.max(0.001, (now - lastFrame) / 1000))
      lastFrame = now
      const beforeY = readScrollTop()

      if (cruiseRef.current) {
        const nextY = clamp(glideYRef.current + 135 * dt, 0, cachedMaxScroll)
        glideYRef.current = nextY
        lastProgrammaticSetYRef.current = nextY
        window.scrollTo(0, nextY)
        if (nextY >= cachedMaxScroll - 1) {
          cruiseRef.current = false
          lastProgrammaticSetYRef.current = null
          setAutoCruise(false)
          onToastRef.current('Reached end of portfolio')
        }
      } else if (programmaticRef.current) {
        const dist = glideTargetYRef.current - glideYRef.current
        if (Math.abs(dist) <= 0.75) {
          const finalY = glideTargetYRef.current
          lastProgrammaticSetYRef.current = finalY
          window.scrollTo(0, finalY)
          programmaticRef.current = false
          lastProgrammaticSetYRef.current = null
        } else {
          const nextY = damp(glideYRef.current, glideTargetYRef.current, 11.5, dt)
          glideYRef.current = nextY
          lastProgrammaticSetYRef.current = nextY
          window.scrollTo(0, nextY)
        }
      }

      syncScrollState(dt)

      const isActiveMotion =
        cruiseRef.current ||
        programmaticRef.current ||
        Math.abs(readScrollTop() - beforeY) > 0.25 ||
        Math.abs(scrollVelRef.current) > 2

      if (isActiveMotion) {
        idleFrames = 0
        rafId = requestAnimationFrame(tick)
      } else if (idleFrames < 4) {
        idleFrames++
        rafId = requestAnimationFrame(tick)
      } else {
        rafId = 0
      }
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== 0) {
          cancelAnimationFrame(rafId)
          rafId = 0
        }
      } else {
        lastFrame = performance.now()
        scheduleMeasure()
        wakeLoop()
      }
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    wakeLoop()

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId)
      if (resizeRaf !== 0) cancelAnimationFrame(resizeRaf)
      wakeLoopRef.current = () => {}
      document.removeEventListener('visibilitychange', onVisibilityChange)
      resizeObserver?.disconnect()
      io.disconnect()
      mediaMotion.removeEventListener('change', handleMediaChange)
      mediaFine.removeEventListener('change', handleMediaChange)
      window.removeEventListener('resize', scheduleMeasure)
      window.removeEventListener('orientationchange', scheduleMeasure)
      window.removeEventListener('load', scheduleMeasure)
      window.visualViewport?.removeEventListener('resize', scheduleMeasure)
      window.removeEventListener('wheel', handleUserInterrupt)
      window.removeEventListener('touchstart', handleUserInterrupt)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('keydown', handleKeyDown)
      for (const px of pxElements) {
        px.style.transform = ''
      }
      if (mainRef.current) {
        mainRef.current.style.transform = ''
        mainRef.current.style.willChange = ''
      }
    }
  }, [
    cancelProgrammaticScroll,
    cmdOpenRef,
    dockPctRef,
    mainRef,
    progBarRef,
    stageRef,
    stepBeat,
    toggleCruise,
  ])

  return {
    activeBeat,
    activeChapterIndex,
    smoothEnabled,
    autoCruise,
    reducedMotion,
    scrollToBeat,
    scrollToTop,
    toggleSmooth,
    toggleCruise,
    stepBeat,
  }
}
