import { useCallback, useEffect, useRef, useState } from 'react'
import { content } from '#/content'
import { StageCanvas } from '#/components/three/StageCanvas'
import { createInitialStageState } from '#/components/three/types'
import type { StageSyncState } from '#/components/three/types'
import { TopHeader } from '#/components/hud/TopHeader'
import { ChapterRail } from '#/components/hud/ChapterRail'
import { ScrollDock } from '#/components/hud/ScrollDock'
import { CommandPalette } from '#/components/hud/CommandPalette'
import { Toast } from '#/components/hud/Toast'
import { CustomCursor } from '#/components/hud/CustomCursor'
import { MobileNavDrawer } from '#/components/layout/MobileNavDrawer'
import { useFluidScroll } from '#/hooks/useFluidScroll'
import { BEATS } from '#/features/portfolio-v3/config/chapters'
import { IntroSection } from './components/sections/IntroSection'
import { StayzaSection } from './components/sections/StayzaSection'
import { CampusFlowSection } from './components/sections/CampusFlowSection'
import { MadadSection } from './components/sections/MadadSection'
import { BuildsSection } from './components/sections/BuildsSection'
import { ExperienceRecognitionSection } from './components/sections/ExperienceRecognitionSection'
import { ProofSection } from './components/sections/ProofSection'
import { WritingCredentialsSection } from './components/sections/WritingCredentialsSection'
import { StackSection } from './components/sections/StackSection'
import { AboutSection } from './components/sections/AboutSection'
import { ContactSection } from './components/sections/ContactSection'

export function PortfolioV3() {
  const mainRef = useRef<HTMLElement>(null)
  const progBarRef = useRef<HTMLDivElement>(null)
  const dockPctRef = useRef<HTMLSpanElement>(null)
  const stageRef = useRef<StageSyncState>(createInitialStageState())
  const cmdOpenRef = useRef(false)
  const toastTimerRef = useRef<number | null>(null)

  const [cmdOpen, setCmdOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  cmdOpenRef.current = cmdOpen

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg)
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null)
    }, 2200)
  }, [])

  const handleBeatActivate = useCallback((_beatIndex: number) => {}, [])

  const {
    activeChapterIndex,
    autoCruise,
    reducedMotion,
    scrollToBeat,
    scrollToTop,
    toggleSmooth,
    toggleCruise,
    stepBeat,
  } = useFluidScroll({
    mainRef,
    progBarRef,
    dockPctRef,
    stageRef,
    cmdOpenRef,
    onBeatActivate: handleBeatActivate,
    onToast: showToast,
  })

  // Apply scoped html class & reset CSS variables cleanly on unmount
  useEffect(() => {
    const html = document.documentElement
    html.classList.add('v3-page')
    try {
      sessionStorage.setItem('intro-seen', '1')
    } catch {
      // Ignore storage errors in restricted contexts
    }

    const handleGlobalCmdKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((prev) => !prev)
      } else if (
        e.key === '/' &&
        !cmdOpenRef.current &&
        !(
          e.target instanceof HTMLElement &&
          (e.target.tagName === 'INPUT' ||
            e.target.tagName === 'TEXTAREA' ||
            e.target.isContentEditable)
        )
      ) {
        e.preventDefault()
        setCmdOpen(true)
      }
    }
    window.addEventListener('keydown', handleGlobalCmdKey)

    return () => {
      window.removeEventListener('keydown', handleGlobalCmdKey)
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
      html.classList.remove('v3-page')
      html.style.removeProperty('--bg')
      html.style.removeProperty('--fg')
      html.style.removeProperty('--ac')
      html.style.removeProperty('--ac2')
    }
  }, [])

  const handleCopyEmail = useCallback(() => {
    const email = content.profile.email
    const done = () => showToast(`Copied ${email}`)
    const fallbackCopy = () => {
      const ta = document.createElement('textarea')
      ta.value = email
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand('copy')
        done()
      } catch {
        showToast(email)
      }
      document.body.removeChild(ta)
    }

    const clipboard = navigator.clipboard as Clipboard | undefined
    if (clipboard) {
      clipboard.writeText(email).then(done, fallbackCopy)
    } else {
      fallbackCopy()
    }
  }, [showToast])

  return (
    <div className="v3-root">
      <svg
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: 0,
          height: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <defs>
          <filter
            id="liquid-ice-warp"
            x="-8%"
            y="-8%"
            width="116%"
            height="116%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012 0.028"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feGaussianBlur
              in="noise"
              stdDeviation="1.4"
              result="smoothNoise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="smoothNoise"
              scale="14"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div id="intro" aria-hidden="true">
        <p className="intro-wordmark">Abdul Rehman</p>
      </div>

      <div id="aura" aria-hidden="true" />
      <StageCanvas stageRef={stageRef} />
      <div className="v3-grain" aria-hidden="true" />
      <div id="progress-bar" ref={progBarRef} aria-hidden="true" />
      <Toast message={toastMsg} />
      <CustomCursor reducedMotion={reducedMotion} />

      <TopHeader
        onJumpTop={scrollToTop}
        onJumpContact={() => scrollToBeat(BEATS.length - 1)}
        onOpenCommandPalette={() => setCmdOpen(true)}
      />

      <ChapterRail
        activeChapterIndex={activeChapterIndex}
        onSelectBeat={scrollToBeat}
      />

      <ScrollDock
        activeChapterIndex={activeChapterIndex}
        autoCruise={autoCruise}
        dockPctRef={dockPctRef}
        onPrev={() => stepBeat(-1)}
        onNext={() => stepBeat(1)}
        onToggleCruise={toggleCruise}
      />

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onSelectBeat={scrollToBeat}
        onToggleCruise={toggleCruise}
        onToggleSmooth={toggleSmooth}
        onCopyEmail={handleCopyEmail}
      />

      <MobileNavDrawer onOpenSearch={() => setCmdOpen(true)} />

      <main className="v3-main" ref={mainRef}>
        <IntroSection />
        <StayzaSection />
        <CampusFlowSection />
        <MadadSection />
        <BuildsSection />
        <ExperienceRecognitionSection />
        <ProofSection reducedMotion={reducedMotion} />
        <WritingCredentialsSection />
        <StackSection />
        <AboutSection />
        <ContactSection
          onCopyEmail={handleCopyEmail}
          onReturnToOrbit={scrollToTop}
        />
      </main>
    </div>
  )
}
