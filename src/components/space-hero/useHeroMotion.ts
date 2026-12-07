import { useEffect } from 'react'
import type { RefObject } from 'react'

/**
 * Lightweight compositor-only parallax & off-screen pause controller:
 *  - Sets `data-paused` whenever the section is off-screen or the tab is hidden.
 *  - Animates `.sh-par--system` and `.sh-par--fg` via direct pixel `translate3d()`
 *    (no CSS custom properties on `container-type: size`, so zero cqw recalc).
 *  - Stops the rAF loop completely once settled.
 */
export function useHeroMotion(
  root: RefObject<HTMLElement | null>,
  systemRef: RefObject<HTMLElement | null>,
  fgRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const rootEl = root.current
    const sysEl = systemRef.current
    const fgEl = fgRef.current
    if (!rootEl) return

    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)')

    let raf = 0
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0
    let inView = false
    let tabVisible = !document.hidden
    let parallaxOn = false

    const syncPaused = () => rootEl.toggleAttribute('data-paused', !(inView && tabVisible))
    syncPaused()

    const write = () => {
      if (sysEl) {
        sysEl.style.transform = `translate3d(${(cx * -8).toFixed(2)}px, ${(cy * -5).toFixed(2)}px, 0)`
      }
      if (fgEl) {
        fgEl.style.transform = `translate3d(${(cx * -15).toFixed(2)}px, ${(cy * -9).toFixed(2)}px, 0)`
      }
    }

    const tick = () => {
      cx += (tx - cx) * 0.08
      cy += (ty - cy) * 0.08
      write()
      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) {
        raf = requestAnimationFrame(tick)
      } else {
        raf = 0
      }
    }
    const kick = () => {
      if (!raf && inView && tabVisible) raf = requestAnimationFrame(tick)
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = (e.clientX / window.innerWidth) * 2 - 1
      ty = (e.clientY / window.innerHeight) * 2 - 1
      kick()
    }
    const onLeave = () => {
      tx = 0
      ty = 0
      kick()
    }

    const enableParallax = () => {
      if (parallaxOn) return
      parallaxOn = true
      rootEl.addEventListener('pointermove', onMove, { passive: true })
      rootEl.addEventListener('pointerleave', onLeave, { passive: true })
    }
    const disableParallax = () => {
      if (!parallaxOn) return
      parallaxOn = false
      rootEl.removeEventListener('pointermove', onMove)
      rootEl.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
      raf = 0
      tx = ty = cx = cy = 0
      if (sysEl) sysEl.style.transform = ''
      if (fgEl) fgEl.style.transform = ''
    }
    const evaluate = () => (mqFine.matches && !mqReduce.matches ? enableParallax() : disableParallax())
    evaluate()

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
        syncPaused()
        if (!inView) {
          cancelAnimationFrame(raf)
          raf = 0
        }
      },
      { threshold: 0 },
    )
    io.observe(rootEl)

    const onVis = () => {
      tabVisible = !document.hidden
      syncPaused()
      if (!tabVisible) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }
    document.addEventListener('visibilitychange', onVis)
    mqReduce.addEventListener('change', evaluate)
    mqFine.addEventListener('change', evaluate)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      mqReduce.removeEventListener('change', evaluate)
      mqFine.removeEventListener('change', evaluate)
      rootEl.removeEventListener('pointermove', onMove)
      rootEl.removeEventListener('pointerleave', onLeave)
      rootEl.removeAttribute('data-paused')
      if (sysEl) sysEl.style.transform = ''
      if (fgEl) fgEl.style.transform = ''
    }
  }, [root, systemRef, fgRef])
}
