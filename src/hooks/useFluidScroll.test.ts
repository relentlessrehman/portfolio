import { describe, expect, it } from 'vitest'
import {
  OVERSCROLL_MAX_PULL,
  computeBeatAnchorY,
  computeRubberBandPull,
  computeSmartStepBeat,
  damp,
  invertRubberBandPull,
  stepOverscrollSpring,
} from './useFluidScroll'

describe('useFluidScroll physics helpers', () => {
  it('damps monotonically toward target regardless of step subdivisions', () => {
    const singleStep = damp(0, 100, 8, 1 / 60)
    const halfStepA = damp(0, 100, 8, 1 / 120)
    const halfStepB = damp(halfStepA, 100, 8, 1 / 120)
    expect(singleStep).toBeGreaterThan(0)
    expect(singleStep).toBeLessThan(100)
    expect(Math.abs(singleStep - halfStepB)).toBeLessThan(1e-9)
  })

  it('applies symmetric logarithmic rubber-band resistance capped below maxPull', () => {
    expect(computeRubberBandPull(0)).toBe(0)
    const small = computeRubberBandPull(40)
    const medium = computeRubberBandPull(240)
    const huge = computeRubberBandPull(5000)

    expect(small).toBeGreaterThan(0)
    expect(medium).toBeGreaterThan(small)
    expect(huge).toBeGreaterThan(medium)
    expect(huge).toBeLessThanOrEqual(OVERSCROLL_MAX_PULL)
    expect(computeRubberBandPull(-240)).toBeCloseTo(-medium, 6)
  })

  it('inverts rubber-band pull cleanly for continuous re-grab', () => {
    const pull = computeRubberBandPull(180)
    const inverted = invertRubberBandPull(pull)
    expect(inverted).toBeCloseTo(180, 4)
  })

  it('settles overscroll spring to 0 with zero oscillation from both directions', () => {
    for (const startPull of [95, -95]) {
      let y = startPull
      let vel = 0
      let frames = 0
      let settled = false

      while (!settled && frames < 180) {
        const res = stepOverscrollSpring(y, vel, 1 / 60)
        y = res.y
        vel = res.vel
        settled = res.settled
        expect(Math.sign(y === 0 ? startPull : y)).toBe(Math.sign(startPull))
        frames++
      }

      expect(settled).toBe(true)
      expect(y).toBe(0)
      expect(vel).toBe(0)
    }
  })

  it('steps smartly by at most one beat and clamps at bounds', () => {
    expect(computeSmartStepBeat(0, -1, 15)).toBe(0)
    expect(computeSmartStepBeat(0, 1, 15)).toBe(1)
    expect(computeSmartStepBeat(4, 1, 15)).toBe(5)
    expect(computeSmartStepBeat(4, -1, 15)).toBe(3)
    expect(computeSmartStepBeat(14, 1, 15)).toBe(14)
  })

  it('anchors tall beats to top when entering from above and bottom when entering from below', () => {
    expect(computeBeatAnchorY(1000, 900, 900, 1)).toBe(1000)
    expect(computeBeatAnchorY(1000, 1400, 900, 1)).toBe(1000)
    expect(computeBeatAnchorY(1000, 1400, 900, -1)).toBe(1500)
  })
})
