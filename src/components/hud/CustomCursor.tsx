import { useEffect, useRef, useState } from 'react'

export function CustomCursor({ reducedMotion }: { reducedMotion: boolean }) {
  const curRef = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (reducedMotion) {
      setEnabled(false)
      return
    }
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    setEnabled(fine)
    if (!fine) return

    let qx = -100
    let qy = -100
    let cx = -100
    let cy = -100
    let rafId = 0

    const onMove = (e: PointerEvent) => {
      qx = e.clientX
      qy = e.clientY
    }
    const onOver = (e: PointerEvent) => {
      const target = e.target
      const hovering =
        target instanceof HTMLElement &&
        Boolean(target.closest('a,button,input,.tier,.build-card'))
      curRef.current?.classList.toggle('h', hovering)
    }

    const loop = () => {
      cx += (qx - cx) * 0.2
      cy += (qy - cy) * 0.2
      if (curRef.current) {
        curRef.current.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`
      }
      rafId = requestAnimationFrame(loop)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver)
    rafId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
    }
  }, [reducedMotion])

  if (!enabled || reducedMotion) return null
  return <div id="cur" ref={curRef} aria-hidden />
}
