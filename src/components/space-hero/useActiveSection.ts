import { useEffect, useState } from 'react'

/**
 * Index of the section currently in view (for the 01–05 rail). One
 * IntersectionObserver; state only changes when the active index changes, so
 * scrolling does not cause re-renders. If none of the target ids exist on the
 * page the rail simply stays on 01.
 */
export function useActiveSection(ids: Array<string | undefined>): number {
  const [active, setActive] = useState(0)
  const key = ids.join('|')

  useEffect(() => {
    if (!key) return
    const targetIds = key.split('|')
    const els = targetIds.map((id) => (id ? document.getElementById(id) : null))
    if (!els.some(Boolean)) return
    const visible = new Map<Element, number>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target, e.isIntersecting ? e.intersectionRatio : 0)
        let best = -1
        let bestRatio = 0
        els.forEach((el, i) => {
          const r = el ? (visible.get(el) ?? 0) : 0
          if (r > bestRatio) {
            bestRatio = r
            best = i
          }
        })
        if (best >= 0) setActive((prev) => (prev === best ? prev : best))
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: [0, 0.01, 0.25, 0.6, 1] },
    )
    els.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [key])

  return active
}
