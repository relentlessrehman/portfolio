import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import type { StageSyncState } from './types'

interface StageCanvasProps {
  stageRef: RefObject<StageSyncState>
}

export function StageCanvas({ stageRef }: StageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let disposed = false
    let cleanup: (() => void) | undefined
    let timerId = 0
    let idleId = 0

    const boot = () => {
      if (disposed) return
      void import('./initStage')
        .then(({ initStage }) => {
          if (!disposed) {
            cleanup = initStage(canvas, stageRef)
          }
        })
        .catch(() => {
          canvas.style.display = 'none'
        })
    }

    const win = window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        opts?: { timeout: number },
      ) => number
      cancelIdleCallback?: (id: number) => void
    }

    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(boot, { timeout: 450 })
    } else {
      timerId = window.setTimeout(boot, 250)
    }

    return () => {
      disposed = true
      if (idleId && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId)
      }
      if (timerId) window.clearTimeout(timerId)
      cleanup?.()
    }
  }, [stageRef])

  return <canvas id="gl" ref={canvasRef} aria-label="Interactive 3D showcase" />
}
