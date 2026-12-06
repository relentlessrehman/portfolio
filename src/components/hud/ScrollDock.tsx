import type { RefObject } from 'react'
import { CHAPTERS } from '#/features/portfolio-v3/config/chapters'

interface ScrollDockProps {
  activeChapterIndex: number
  autoCruise: boolean
  dockPctRef: RefObject<HTMLSpanElement | null>
  onPrev: () => void
  onNext: () => void
  onToggleCruise: () => void
}

export function ScrollDock({
  activeChapterIndex,
  autoCruise,
  dockPctRef,
  onPrev,
  onNext,
  onToggleCruise,
}: ScrollDockProps) {
  const activeChapter = CHAPTERS.at(activeChapterIndex) ?? CHAPTERS[0]
  const isHidden =
    activeChapterIndex === 0 || activeChapterIndex === CHAPTERS.length - 1

  return (
    <div
      id="dock"
      role="toolbar"
      aria-label="Scroll and navigation controls"
      className={isHidden ? 'dock-hidden' : undefined}
    >
      <button
        className="v3-dock-btn"
        id="prev-ch"
        type="button"
        title="Previous chapter (K)"
        aria-label="Previous chapter"
        onClick={onPrev}
      >
        ↑
      </button>
      <div className="v3-dock-status">
        <strong id="dock-num">{activeChapter.num}</strong>
        <span id="dock-name">{activeChapter.name}</span>
        <span className="v3-dock-pct" id="dock-pct" ref={dockPctRef}>
          0%
        </span>
      </div>
      <button
        className="v3-dock-btn"
        id="next-ch"
        type="button"
        title="Next chapter (J)"
        aria-label="Next chapter"
        onClick={onNext}
      >
        ↓
      </button>
      <span className="v3-dock-sep" aria-hidden />
      <button
        className={`v3-dock-btn${autoCruise ? ' active' : ''}`}
        id="cruise-btn"
        type="button"
        title="Toggle auto-cruise (Space)"
        aria-label="Toggle auto-cruise"
        aria-pressed={autoCruise}
        onClick={onToggleCruise}
      >
        {autoCruise ? '❚❚' : '▶'}
      </button>
    </div>
  )
}
