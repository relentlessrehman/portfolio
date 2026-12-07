import { useEffect } from 'react'
import type { RefObject } from 'react'
import { createPlanetGL } from './planetGL'
import type { PlanetGL } from './planetGL'
import texDesktop from './assets/planet-tex-desktop.webp'
import texMobile from './assets/planet-tex-mobile.webp'

/** Rad/s the planet turns by itself (≈ one revolution per 3 minutes). */
const BASE_SPIN = 0.035
/** Extra rad/s at the screen edge. Larger than BASE_SPIN, so the cursor can reverse the spin. */
const CURSOR_SPIN = 0.34
/** The dust ring turns at this fraction of the planet's angular speed. */
const RING_RATIO = 0.55
const RING_TILT = 74
const RING_PERSPECTIVE_RATIO = 1.66667 // 166.667cqw / 100 – pre-resolved in px to avoid per-frame cqw recalc

/**
 * Live revolution of the planet and its dust ring.
 *
 *  • Idle: constant slow spin (surface moves left→right, like a real prograde planet).
 *  • Cursor: angular velocity is steered by pointer position relative to the planet;
 *    right spins faster, left slows, stops, and reverses; vertical tilts axis.
 *  • Performance: proximity-lazy WebGL2 boot (~85% viewport margin), 24 fps idle /
 *    45 fps while steering, pre-resolved px perspective, and zero loop when off-screen.
 */
export function useOrbitalMotion(
  root: RefObject<HTMLElement | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
) {
  useEffect(() => {
    const rootEl = root.current
    const canvas = canvasRef.current
    if (!rootEl || !canvas) return

    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mqNarrow = window.matchMedia('(max-width: 900px), (orientation: portrait)')
    const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const rings = Array.from(rootEl.querySelectorAll<HTMLElement>('.sh-ring__plane'))
    const systemEl = rootEl.querySelector<HTMLElement>('.sh-system')

    let gl: PlanetGL | null = null
    let disposed = false
    let raf = 0
    let last = 0
    let lastDraw = 0
    let lastPointer = -1e9
    let inView = false
    let nearView = false
    let tabVisible = !document.hidden
    let yaw = 1.1
    let tilt = 0.18
    let omega = -BASE_SPIN
    let ringDeg = 0
    let px = 0.5
    let py = 0.5
    let havePointer = false
    let rect = { cx: window.innerWidth * 0.64, cy: window.innerHeight * 0.55 }
    let perspectivePx = Math.round((systemEl?.clientWidth || window.innerWidth * 0.68) * RING_PERSPECTIVE_RATIO)
    let rectDirty = true
    let sizeDirty = true

    const measure = () => {
      const r = canvas.getBoundingClientRect()
      rect = { cx: r.left + r.width / 2, cy: r.top + r.height / 2 }
      if (sizeDirty) {
        if (systemEl) {
          perspectivePx = Math.max(300, Math.round(systemEl.clientWidth * RING_PERSPECTIVE_RATIO))
        }
        if (gl) {
          gl.resize(canvas.clientWidth, canvas.clientHeight, window.devicePixelRatio || 1)
          sizeDirty = false
        }
      }
      rectDirty = false
    }

    const writeRings = () => {
      const t = `perspective(${perspectivePx}px) rotateX(${RING_TILT}deg) rotateZ(${ringDeg.toFixed(2)}deg)`
      for (const el of rings) el.style.transform = t
    }

    const frame = (now: number) => {
      raf = 0
      if (disposed || !inView || !tabVisible) return
      raf = requestAnimationFrame(frame)
      const pointerActive = havePointer && now - lastPointer < 1500
      if (now - lastDraw < (pointerActive ? 22 : 41)) return // ~45 fps steering, ~24 fps idle
      const dt = Math.min(0.1, (now - (last || now)) / 1000)
      last = now
      lastDraw = now
      if (rectDirty || sizeDirty) measure()

      let dir = 0
      let tiltTarget = 0.18
      if (havePointer && mqFine.matches) {
        dir = Math.max(-1, Math.min(1, (px - rect.cx) / (window.innerWidth * 0.42)))
        dir = Math.sign(dir) * Math.pow(Math.abs(dir), 1.15)
        tiltTarget = 0.18 + Math.max(-1, Math.min(1, (py - rect.cy) / (window.innerHeight * 0.5))) * 0.16
      }
      const target = -(BASE_SPIN + CURSOR_SPIN * dir)
      const k = 1 - Math.exp(-dt / 0.9)
      omega += (target - omega) * k
      tilt += (tiltTarget - tilt) * (1 - Math.exp(-dt / 1.2))
      yaw += omega * dt
      ringDeg += ((omega * 180) / Math.PI) * RING_RATIO * dt

      gl?.render(yaw, tilt)
      writeRings()
    }

    const start = () => {
      if (!raf && !disposed && inView && tabVisible && !mqReduce.matches) {
        last = 0
        raf = requestAnimationFrame(frame)
      }
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      px = e.clientX
      py = e.clientY
      havePointer = true
      lastPointer = performance.now()
    }
    const onLeave = () => {
      havePointer = false
    }
    const onScroll = () => {
      if (inView) rectDirty = true
    }
    const onResize = () => {
      rectDirty = true
      sizeDirty = true
    }

    const boot = async () => {
      if (gl || disposed || mqReduce.matches || !nearView) return
      try {
        const g = await createPlanetGL(canvas, mqNarrow.matches ? texMobile : texDesktop, () => {
          gl?.dispose()
          gl = null
          rootEl.classList.remove('sh-gl-on')
        })
        if (!g) return
        if (disposed as boolean) {
          g.dispose()
          return
        }
        gl = g
        sizeDirty = true
        measure()
        gl.render(yaw, tilt)
        rootEl.classList.add('sh-gl-on')
      } catch {
        /* keep the static artwork */
      }
    }

    const evaluate = () => {
      if (mqReduce.matches) {
        stop()
        gl?.dispose()
        gl = null
        rootEl.classList.remove('sh-gl-on')
        for (const el of rings) el.style.transform = ''
      } else {
        if (nearView) void boot()
        if (inView) start()
      }
    }

    const ioNear = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        nearView = true
        ioNear.disconnect()
        if (!mqReduce.matches) void boot()
      },
      { rootMargin: '85% 0px 85% 0px', threshold: 0 },
    )
    ioNear.observe(rootEl)

    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting
      if (inView) {
        rectDirty = true
        start()
      } else {
        stop()
      }
    })
    io.observe(rootEl)

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            onResize()
          })
        : null
    ro?.observe(canvas)

    const onVis = () => {
      tabVisible = !document.hidden
      if (tabVisible) start()
      else stop()
    }
    document.addEventListener('visibilitychange', onVis)
    rootEl.addEventListener('pointermove', onMove, { passive: true })
    rootEl.addEventListener('pointerleave', onLeave, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    mqReduce.addEventListener('change', evaluate)

    return () => {
      disposed = true
      stop()
      ioNear.disconnect()
      io.disconnect()
      ro?.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      rootEl.removeEventListener('pointermove', onMove)
      rootEl.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll)
      mqReduce.removeEventListener('change', evaluate)
      gl?.dispose()
      gl = null
      rootEl.classList.remove('sh-gl-on')
    }
  }, [root, canvasRef])
}
