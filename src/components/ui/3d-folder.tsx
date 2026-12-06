import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { Link } from '@tanstack/react-router'
import { useReducedMotion } from 'motion/react'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderGit2,
  X,
} from 'lucide-react'
import { cn } from '#/lib/utils'

export interface FolderProject {
  id: string
  slug: string
  title: string
  subtitle: string
  status: string
  tech: Array<string>
  image?: string
  metric?: string
  liveUrl?: string
  githubUrl?: string
  accent: string
}

export interface ProjectFolderGroup {
  id: string
  title: string
  eyebrow: string
  description: string
  accent: string
  projects: Array<FolderProject>
}

function BlueprintStage({
  project,
  compact = false,
}: {
  project: FolderProject
  compact?: boolean
}) {
  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#070b15] text-[#f4f6fb]"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(244,246,251,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,246,251,0.045) 1px, transparent 1px)',
        backgroundSize: compact ? '14px 14px' : '28px 28px',
      }}
    >
      <div
        className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full opacity-25 blur-2xl"
        style={{ background: project.accent }}
        aria-hidden
      />

      <div
        className={cn(
          'relative z-10 flex items-center justify-between',
          compact ? 'px-2.5 pt-2.5' : 'px-6 pt-5 md:px-8 md:pt-7',
        )}
      >
        <span
          className={cn(
            'inline-flex items-center gap-1.5 font-mono uppercase text-[#9aa6be]',
            compact ? 'text-[7px] tracking-[0.08em]' : 'text-[11px] tracking-[0.14em]',
          )}
        >
          <span
            className={cn('rounded-full', compact ? 'h-1.5 w-1.5' : 'h-2 w-2')}
            style={{ background: project.accent }}
          />
          {project.status}
        </span>

        {!compact && project.metric ? (
          <span
            className="rounded-md border px-2.5 py-1 font-mono text-[11px] tracking-[0.06em]"
            style={{
              borderColor: `${project.accent}55`,
              background: `${project.accent}18`,
              color: project.accent,
            }}
          >
            {project.metric}
          </span>
        ) : null}
      </div>

      <div
        className={cn(
          'relative z-10 my-auto',
          compact ? 'px-2.5 py-1' : 'px-6 py-4 md:px-8',
        )}
      >
        {compact && project.metric ? (
          <p
            className="mb-1 truncate font-mono text-[8px] font-medium uppercase tracking-[0.06em]"
            style={{ color: project.accent }}
          >
            {project.metric}
          </p>
        ) : null}

        <h4
          className={cn(
            'font-display font-semibold tracking-[-0.03em] text-white',
            compact
              ? 'line-clamp-2 text-[11.5px] leading-[1.12]'
              : 'text-2xl leading-[1.08] md:text-4xl',
          )}
        >
          {project.title}
        </h4>

        {!compact ? (
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#b4bdd0] md:text-base">
            {project.subtitle}
          </p>
        ) : null}
      </div>

      <div
        className={cn(
          'relative z-10 flex flex-wrap gap-1.5 border-t border-white/10 bg-black/25',
          compact ? 'px-2.5 py-1.5' : 'px-6 py-3.5 md:px-8',
        )}
      >
        {project.tech.slice(0, compact ? 2 : 5).map((item) => (
          <span
            key={item}
            className={cn(
              'rounded border border-white/10 bg-white/[0.04] font-mono text-[#c4cde0]',
              compact ? 'px-1 py-0.5 text-[7px]' : 'px-2 py-0.5 text-[11px]',
            )}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}

interface FolderCardFaceProps {
  project: FolderProject
  delay: number
  isVisible: boolean
  index: number
  totalCount: number
  onClick: () => void
  isSelected: boolean
  reducedMotion: boolean
}

const FolderCardFace = forwardRef<HTMLButtonElement, FolderCardFaceProps>(
  (
    {
      project,
      delay,
      isVisible,
      index,
      totalCount,
      onClick,
      isSelected,
      reducedMotion,
    },
    ref,
  ) => {
    const middleIndex = (totalCount - 1) / 2
    const factor = totalCount > 1 ? (index - middleIndex) / middleIndex : 0
    const rotation = factor * 16
    const translationX = factor * 58
    const translationY = Math.abs(factor) * 10

    return (
      <button
        ref={ref}
        type="button"
        aria-label={`Inspect ${project.title}`}
        tabIndex={isVisible ? 0 : -1}
        className={cn(
          'group/card absolute h-32 w-24 cursor-pointer rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-accent',
          isSelected && 'pointer-events-none opacity-0',
        )}
        style={{
          transform: isVisible
            ? `translateY(calc(-92px + ${translationY}px)) translateX(${translationX}px) rotate(${rotation}deg) scale(1)`
            : 'translateY(4px) translateX(0px) rotate(0deg) scale(0.45)',
          opacity: isSelected ? 0 : isVisible ? 1 : 0,
          pointerEvents: isVisible && !isSelected ? 'auto' : 'none',
          transition: reducedMotion
            ? 'none'
            : `transform 620ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, opacity 420ms ease ${delay}ms`,
          zIndex: 10 + index,
          left: '-48px',
          top: '-64px',
        }}
        onClick={(e) => {
          e.stopPropagation()
          onClick()
        }}
      >
        <div
          className={cn(
            'relative h-full w-full overflow-hidden rounded-xl border border-white/15 bg-[#0c101d] shadow-[0_18px_36px_-10px_rgba(0,0,0,0.8)]',
            'transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
            'group-hover/card:-translate-y-4 group-hover/card:scale-115 group-hover/card:border-white/35',
          )}
        >
          {project.image ? (
            <>
              <img
                src={project.image}
                alt={project.title}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#05070e]/95 via-[#05070e]/25 to-transparent" />
              <div className="absolute right-2 bottom-2 left-2">
                {project.metric ? (
                  <p
                    className="truncate font-mono text-[7.5px] uppercase tracking-[0.06em]"
                    style={{ color: project.accent }}
                  >
                    {project.metric}
                  </p>
                ) : null}
                <p className="truncate font-display text-[10.5px] font-semibold text-white">
                  {project.title}
                </p>
              </div>
            </>
          ) : (
            <BlueprintStage project={project} compact />
          )}
        </div>
      </button>
    )
  },
)
FolderCardFace.displayName = 'FolderCardFace'

interface FolderLightboxProps {
  projects: Array<FolderProject>
  currentIndex: number
  isOpen: boolean
  onClose: () => void
  sourceRect: DOMRect | null
  onCloseComplete: () => void
  onNavigate: (index: number) => void
}

function FolderLightbox({
  projects,
  currentIndex,
  isOpen,
  onClose,
  sourceRect,
  onCloseComplete,
  onNavigate,
}: FolderLightboxProps) {
  const reducedMotion = Boolean(useReducedMotion())
  const [animationPhase, setAnimationPhase] = useState<
    'initial' | 'animating' | 'complete'
  >('initial')
  const [isClosing, setIsClosing] = useState(false)
  const [shouldRender, setShouldRender] = useState(false)
  const [internalIndex, setInternalIndex] = useState(currentIndex)
  const [isSliding, setIsSliding] = useState(false)

  const totalProjects = projects.length
  const hasNext = internalIndex < totalProjects - 1
  const hasPrev = internalIndex > 0
  const currentProject = projects.at(internalIndex)

  useEffect(() => {
    if (isOpen && currentIndex !== internalIndex && !isSliding) {
      if (reducedMotion) {
        setInternalIndex(currentIndex)
        return
      }
      setIsSliding(true)
      const timer = window.setTimeout(() => {
        setInternalIndex(currentIndex)
        setIsSliding(false)
      }, 280)
      return () => window.clearTimeout(timer)
    }
  }, [currentIndex, isOpen, internalIndex, isSliding, reducedMotion])

  useEffect(() => {
    if (isOpen) {
      setInternalIndex(currentIndex)
      setIsSliding(false)
    }
  }, [isOpen, currentIndex])

  const navigateNext = useCallback(() => {
    if (internalIndex >= totalProjects - 1 || isSliding) return
    onNavigate(internalIndex + 1)
  }, [internalIndex, totalProjects, isSliding, onNavigate])

  const navigatePrev = useCallback(() => {
    if (internalIndex <= 0 || isSliding) return
    onNavigate(internalIndex - 1)
  }, [internalIndex, isSliding, onNavigate])

  const handleClose = useCallback(() => {
    setIsClosing(true)
    onClose()
    window.setTimeout(
      () => {
        setIsClosing(false)
        setShouldRender(false)
        setAnimationPhase('initial')
        onCloseComplete()
      },
      reducedMotion ? 0 : 320,
    )
  }, [onClose, onCloseComplete, reducedMotion])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose()
      if (e.key === 'ArrowRight') navigateNext()
      if (e.key === 'ArrowLeft') navigatePrev()
    }
    window.addEventListener('keydown', handleKeyDown)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen, handleClose, navigateNext, navigatePrev])

  useLayoutEffect(() => {
    if (isOpen && sourceRect) {
      setShouldRender(true)
      setIsClosing(false)
      if (reducedMotion) {
        setAnimationPhase('complete')
        return
      }
      setAnimationPhase('initial')
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setAnimationPhase('animating')
        })
      })
      const timer = window.setTimeout(() => {
        setAnimationPhase('complete')
      }, 460)
      return () => window.clearTimeout(timer)
    }
  }, [isOpen, sourceRect, reducedMotion])

  if (!shouldRender || !currentProject || typeof document === 'undefined') {
    return null
  }

  const getInitialStyles = (): React.CSSProperties => {
    if (!sourceRect || reducedMotion) return {}
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    const targetWidth = Math.min(820, viewportWidth - 48)
    const targetHeight = Math.min(viewportHeight * 0.85, 620)
    const targetX = (viewportWidth - targetWidth) / 2
    const targetY = (viewportHeight - targetHeight) / 2
    const scaleX = sourceRect.width / targetWidth
    const scaleY = sourceRect.height / targetHeight
    const scale = Math.max(scaleX, scaleY)
    const translateX =
      sourceRect.left + sourceRect.width / 2 - (targetX + targetWidth / 2)
    const translateY =
      sourceRect.top + sourceRect.height / 2 - (targetY + targetHeight / 2)
    return {
      transform: `translate(${translateX}px, ${translateY}px) scale(${scale})`,
      opacity: 0.45,
      borderRadius: '14px',
    }
  }

  const getFinalStyles = (): React.CSSProperties => ({
    transform: 'translate(0, 0) scale(1)',
    opacity: 1,
    borderRadius: '22px',
  })

  const currentStyles =
    animationPhase === 'initial' && !isClosing
      ? getInitialStyles()
      : getFinalStyles()

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${currentProject.title} preview`}
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 md:p-8"
      onClick={handleClose}
      style={{
        opacity: isClosing ? 0 : 1,
        transition: reducedMotion ? 'none' : 'opacity 320ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div
        className="absolute inset-0 bg-[#04060d]/88 backdrop-blur-xl"
        style={{
          opacity: animationPhase === 'initial' && !isClosing ? 0 : 1,
          transition: reducedMotion ? 'none' : 'opacity 380ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          handleClose()
        }}
        aria-label="Close preview"
        className="fixed top-5 right-5 z-[130] flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#0c101d]/90 text-white shadow-xl transition-transform hover:scale-105 hover:border-white/30"
      >
        <X className="h-5 w-5" aria-hidden />
      </button>

      {hasPrev ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            navigatePrev()
          }}
          aria-label="Previous project"
          className="fixed left-3 z-[130] hidden h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#0c101d]/90 text-white shadow-xl transition-transform hover:scale-105 md:left-8 md:flex"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </button>
      ) : null}

      {hasNext ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            navigateNext()
          }}
          aria-label="Next project"
          className="fixed right-3 z-[130] hidden h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#0c101d]/90 text-white shadow-xl transition-transform hover:scale-105 md:right-8 md:flex"
        >
          <ChevronRight className="h-5 w-5" aria-hidden />
        </button>
      ) : null}

      <div
        className="relative z-[125] w-full max-w-4xl"
        onClick={(e) => e.stopPropagation()}
        style={{
          ...currentStyles,
          transform: isClosing
            ? 'translate(0, 0) scale(0.94)'
            : currentStyles.transform,
          transition:
            reducedMotion || (animationPhase === 'initial' && !isClosing)
              ? 'none'
              : 'transform 480ms cubic-bezier(0.16, 1, 0.3, 1), opacity 360ms ease-out, border-radius 480ms ease',
          transformOrigin: 'center center',
        }}
      >
        <div className="overflow-hidden rounded-[inherit] border border-white/15 bg-[#0c101d] shadow-[0_36px_80px_-20px_rgba(0,0,0,0.8)]">
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#070b15]">
            <div
              className="flex h-full w-full"
              style={{
                transform: `translateX(-${internalIndex * 100}%)`,
                transition:
                  !reducedMotion && isSliding
                    ? 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)'
                    : 'none',
              }}
            >
              {projects.map((project) => (
                <div key={project.id} className="relative h-full min-w-full">
                  {project.image ? (
                    <>
                      <img
                        src={project.image}
                        alt={project.title}
                        className="h-full w-full select-none object-cover"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-[#0c101d]/90" />
                    </>
                  ) : (
                    <BlueprintStage project={project} />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-white/10 bg-[#0c101d] px-6 py-5 md:px-8 md:py-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-white md:text-2xl">
                    {currentProject.title}
                  </h3>
                  {currentProject.metric ? (
                    <span
                      className="rounded-md border px-2 py-0.5 font-mono text-[10.5px]"
                      style={{
                        borderColor: `${currentProject.accent}45`,
                        background: `${currentProject.accent}15`,
                        color: currentProject.accent,
                      }}
                    >
                      {currentProject.metric}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-[#9aa6be]">
                  {currentProject.subtitle}
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#080c17] px-2.5 py-1">
                    {projects.map((proj, idx) => (
                      <button
                        key={proj.id}
                        type="button"
                        aria-label={`View ${proj.title}`}
                        onClick={() => {
                          if (!isSliding && idx !== internalIndex) {
                            onNavigate(idx)
                          }
                        }}
                        className={cn(
                          'h-1.5 w-1.5 rounded-full transition-all duration-300',
                          idx === internalIndex
                            ? 'scale-150 bg-[#38bdf8]'
                            : 'bg-white/25 hover:bg-white/55',
                        )}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[11px] text-[#8b97b1]">
                    {internalIndex + 1} / {totalProjects}
                  </span>
                  <div className="ml-auto flex items-center gap-1 md:hidden">
                    <button
                      type="button"
                      disabled={!hasPrev}
                      onClick={navigatePrev}
                      aria-label="Previous project"
                      className="rounded-lg border border-white/10 p-1.5 text-white disabled:opacity-30"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      disabled={!hasNext}
                      onClick={navigateNext}
                      aria-label="Next project"
                      className="rounded-lg border border-white/10 p-1.5 text-white disabled:opacity-30"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {currentProject.liveUrl ? (
                  <a
                    href={currentProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 font-mono text-[11.5px] text-white transition-colors hover:border-white/35"
                  >
                    Live
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                  </a>
                ) : null}

                {currentProject.githubUrl ? (
                  <a
                    href={currentProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 font-mono text-[11.5px] text-white transition-colors hover:border-white/35"
                  >
                    <FolderGit2 className="h-3.5 w-3.5" aria-hidden />
                    GitHub
                  </a>
                ) : null}

                <Link
                  to="/projects/$slug"
                  params={{ slug: currentProject.slug }}
                  onClick={handleClose}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#38bdf8] px-4 py-2.5 font-mono text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#05070e] transition-opacity hover:opacity-90"
                >
                  Read case study
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export interface AnimatedFolderProps {
  folder: ProjectFolderGroup
  className?: string
}

export function AnimatedFolder({ folder, className }: AnimatedFolderProps) {
  const reducedMotion = Boolean(useReducedMotion())
  const [isFanned, setIsFanned] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [sourceRect, setSourceRect] = useState<DOMRect | null>(null)
  const [hiddenCardId, setHiddenCardId] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([])

  const previewProjects = folder.projects.slice(0, 3)

  useEffect(() => {
    if (!isFanned) return
    const handleOutside = (e: PointerEvent) => {
      if (
        e.pointerType !== 'mouse' &&
        rootRef.current &&
        !rootRef.current.contains(e.target as Node)
      ) {
        setIsFanned(false)
      }
    }
    document.addEventListener('pointerdown', handleOutside)
    return () => document.removeEventListener('pointerdown', handleOutside)
  }, [isFanned])

  const openProjectAt = (project: FolderProject, index: number) => {
    const cardEl = cardRefs.current.at(index)
    if (cardEl) setSourceRect(cardEl.getBoundingClientRect())
    else if (rootRef.current) setSourceRect(rootRef.current.getBoundingClientRect())
    setSelectedIndex(index)
    setHiddenCardId(project.id)
  }

  const handleCloseLightbox = () => {
    setSelectedIndex(null)
    setSourceRect(null)
  }

  const handleCloseComplete = () => {
    setHiddenCardId(null)
  }

  const handleNavigate = (newIndex: number) => {
    setSelectedIndex(newIndex)
    setHiddenCardId(folder.projects.at(newIndex)?.id ?? null)
  }

  return (
    <>
      <div
        ref={rootRef}
        className={cn(
          'group relative flex min-h-[296px] flex-col items-center justify-between rounded-2xl border border-border bg-[#0c101d]/80 px-5 pt-10 pb-5 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-border-strong',
          isFanned && 'border-border-strong',
          className,
        )}
        style={{
          perspective: '1200px',
          transform:
            isFanned && !reducedMotion ? 'translateY(-3px)' : 'translateY(0px)',
        }}
        onMouseEnter={() => setIsFanned(true)}
        onMouseLeave={() => setIsFanned(false)}
        onClick={() => {
          if (!isFanned) {
            setIsFanned(true)
            return
          }
          const first = folder.projects.at(0)
          if (first) openProjectAt(first, 0)
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-500"
          style={{
            background: `radial-gradient(circle at 50% 62%, ${folder.accent} 0%, transparent 72%)`,
            opacity: isFanned ? 0.14 : 0,
          }}
          aria-hidden
        />

        <div
          className="relative flex items-center justify-center"
          style={{ height: '148px', width: '192px' }}
        >
          {/* Folder Backplate */}
          <div
            className="absolute h-24 w-36 rounded-xl border border-white/15 bg-[#0e1629] shadow-lg"
            style={{
              transformOrigin: 'bottom center',
              transform: isFanned
                ? 'rotateX(-18deg) scaleY(1.04)'
                : 'rotateX(0deg) scaleY(1)',
              transition: reducedMotion
                ? 'none'
                : 'transform 560ms cubic-bezier(0.16, 1, 0.3, 1)',
              zIndex: 10,
            }}
          />

          {/* Top Folder Tab */}
          <div
            className="absolute h-4 w-14 rounded-t-lg border-x border-t border-white/15 bg-[#131d36]"
            style={{
              top: 'calc(50% - 48px - 11px)',
              left: 'calc(50% - 72px + 12px)',
              transformOrigin: 'bottom center',
              transform: isFanned
                ? 'rotateX(-26deg) translateY(-3px)'
                : 'rotateX(0deg) translateY(0)',
              transition: reducedMotion
                ? 'none'
                : 'transform 560ms cubic-bezier(0.16, 1, 0.3, 1)',
              zIndex: 10,
            }}
          >
            <span
              className="mx-2 mt-1.5 block h-0.5 rounded-full"
              style={{ background: folder.accent }}
            />
          </div>

          {/* Fanned Project Cards */}
          <div
            className="absolute"
            style={{
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 20,
            }}
          >
            {previewProjects.map((project, index) => (
              <FolderCardFace
                key={project.id}
                ref={(el) => {
                  cardRefs.current[index] = el
                }}
                project={project}
                delay={index * 45}
                isVisible={isFanned}
                index={index}
                totalCount={previewProjects.length}
                onClick={() => openProjectAt(project, index)}
                isSelected={hiddenCardId === project.id}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>

          {/* Glassmorphic Front Pocket */}
          <div
            className="absolute h-24 w-36 rounded-xl border border-white/20 bg-gradient-to-b from-[#18233f] to-[#0d1426] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.75)]"
            style={{
              top: 'calc(50% - 48px + 6px)',
              transformOrigin: 'bottom center',
              transform: isFanned
                ? 'rotateX(34deg) translateY(10px)'
                : 'rotateX(0deg) translateY(0)',
              transition: reducedMotion
                ? 'none'
                : 'transform 560ms cubic-bezier(0.16, 1, 0.3, 1)',
              zIndex: 30,
            }}
          >
            <div className="flex h-full flex-col justify-between p-3">
              <div className="flex items-center justify-between">
                <span
                  className="h-1.5 w-6 rounded-full"
                  style={{ background: folder.accent }}
                />
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#9aa6be]">
                  {String(folder.projects.length).padStart(2, '0')}
                </span>
              </div>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#c4cde0]">
                {folder.eyebrow}
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 w-full text-center">
          <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
            {folder.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {folder.description}
          </p>
          <p className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-subtle-foreground">
            {isFanned
              ? `Click a card · ${folder.projects.length} inside`
              : `${folder.projects.length} ${folder.projects.length === 1 ? 'project' : 'projects'} · Hover or tap`}
          </p>
        </div>
      </div>

      <FolderLightbox
        projects={folder.projects}
        currentIndex={selectedIndex ?? 0}
        isOpen={selectedIndex !== null}
        onClose={handleCloseLightbox}
        sourceRect={sourceRect}
        onCloseComplete={handleCloseComplete}
        onNavigate={handleNavigate}
      />
    </>
  )
}
