export type PhoneMode = 'now' | 'day' | 'imp'

export type VerificationTier = 1 | 2 | 3

export type SceneIndex = -1 | 0

export interface StageSyncState {
  scene: SceneIndex
  pose: number
  ac: string
  ac2: string
  fg: string
  progress: number
  beatProgress: number
  scrollY: number
  scrollVel: number
  /** Normalized rubber-band overscroll pull in [-1, 1] */
  overscrollPull: number
  reducedMotion: boolean
}

export function createInitialStageState(
  reducedMotion = false,
): StageSyncState {
  return {
    scene: -1,
    pose: 0,
    ac: '#e07a47',
    ac2: '#9a3c16',
    fg: '#f6f1ec',
    progress: 0,
    beatProgress: 0,
    scrollY: 0,
    scrollVel: 0,
    overscrollPull: 0,
    reducedMotion,
  }
}
