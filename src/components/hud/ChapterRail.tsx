import { CHAPTERS } from '#/features/portfolio-v3/config/chapters'

interface ChapterRailProps {
  activeChapterIndex: number
  onSelectBeat: (beatIndex: number) => void
}

export function ChapterRail({
  activeChapterIndex,
  onSelectBeat,
}: ChapterRailProps) {
  return (
    <nav id="rail" aria-label="Portfolio chapters">
      {CHAPTERS.map((chapter, idx) => (
        <a
          key={chapter.id}
          href={`#${chapter.id}`}
          className={idx === activeChapterIndex ? 'on' : undefined}
          onClick={(e) => {
            e.preventDefault()
            e.currentTarget.blur()
            onSelectBeat(chapter.beatIndex)
          }}
        >
          <span>
            {chapter.num} {chapter.name}
          </span>
          <i aria-hidden />
        </a>
      ))}
    </nav>
  )
}
