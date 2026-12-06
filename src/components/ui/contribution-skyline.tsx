'use client'

import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
} from 'motion/react'
import { Volume2, VolumeX } from 'lucide-react'
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type {
  KeyboardEvent as RKeyboardEvent,
  PointerEvent as RPointerEvent,
} from 'react'

export type ContributionSkylineProps = {
  title?: string
  /** Contributions per day, oldest first, ending on today or endDate */
  data?: Array<number>
  endDate?: Date
  /** Five-step palette: none, then four ascending intensities */
  palette?: [string, string, string, string, string]
  /** Singular and plural labels for a contribution */
  noun?: [string, string]
  /** Start in 3D skyline mode instead of the flat grid */
  defaultSkyline?: boolean
  /** Initial synthesized Web Audio state (user can toggle in header) */
  sound?: boolean
  /** Audio volume between 0 and 1 */
  volume?: number
  /** Gentle idle preview cycle before visitor interaction */
  autoplay?: boolean
  /** Optional contextual sprint label shown on hover */
  getContextLabel?: (date: Date) => string | undefined
  className?: string
}

type Engine = { ctx: AudioContext; noise: AudioBuffer }
const ENGINE_KEY = '__uiSoundEngine'
const engine = (): Engine | null =>
  (globalThis as unknown as Record<string, Engine | undefined>)[ENGINE_KEY] ??
  null

function unlockAudio() {
  const g = globalThis as unknown as Record<string, Engine | undefined>
  const existing = g[ENGINE_KEY]
  if (existing) {
    if (existing.ctx.state === 'suspended') void existing.ctx.resume()
    return
  }
  const winAudio = window as unknown as {
    AudioContext?: typeof AudioContext
    webkitAudioContext?: typeof AudioContext
  }
  const AC = winAudio.AudioContext ?? winAudio.webkitAudioContext
  if (!AC) return
  const ctx = new AC()
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const channel = noise.getChannelData(0)
  for (let i = 0; i < channel.length; i++) {
    channel[i] = Math.random() * 2 - 1
  }
  g[ENGINE_KEY] = { ctx, noise }
}

type NoteOpts = {
  at?: number
  dur?: number
  gain?: number
  type?: OscillatorType
  glide?: number
  bell?: number
}

type Sound = {
  note: (freq: number, o?: NoteOpts) => void
  whoosh: (
    from: number,
    to: number,
    o?: { at?: number; dur?: number; gain?: number },
  ) => void
  tick: (o?: { at?: number; freq?: number; gain?: number }) => void
}

function useSound(enabled: boolean, volume: number): Sound {
  useEffect(() => {
    if (!enabled) return
    window.addEventListener('pointerdown', unlockAudio, true)
    window.addEventListener('keydown', unlockAudio, true)
    return () => {
      window.removeEventListener('pointerdown', unlockAudio, true)
      window.removeEventListener('keydown', unlockAudio, true)
    }
  }, [enabled])

  const on = useRef(enabled)
  on.current = enabled
  const vol = useRef(volume)
  vol.current = Math.max(0, Math.min(1, volume))

  return useMemo(() => {
    const live = (): Engine | null => {
      const e = engine()
      return e && on.current && vol.current > 0 && e.ctx.state === 'running'
        ? e
        : null
    }
    const env = (
      ctx: AudioContext,
      t: number,
      peak: number,
      attack: number,
      dur: number,
    ) => {
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack)
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
      return g
    }

    return {
      note(freq, o = {}) {
        const e = live()
        if (!e) return
        const { ctx } = e
        const t = ctx.currentTime + 0.01 + (o.at ?? 0)
        const dur = o.dur ?? 0.3
        const peak = (o.gain ?? 0.14) * vol.current
        const lp = ctx.createBiquadFilter()
        lp.type = 'lowpass'
        lp.frequency.value = 7000
        lp.connect(ctx.destination)
        const g = env(ctx, t, peak, 0.006, dur)
        g.connect(lp)
        const a = ctx.createOscillator()
        a.type = o.type ?? 'sine'
        a.frequency.setValueAtTime(freq, t)
        if (o.glide) {
          a.frequency.exponentialRampToValueAtTime(o.glide, t + dur * 0.6)
        }
        a.connect(g)
        a.start(t)
        a.stop(t + dur + 0.05)

        const bell = o.bell ?? 0.25
        if (bell > 0) {
          const g2 = env(ctx, t, peak * bell, 0.003, dur * 0.4)
          g2.connect(lp)
          const b = ctx.createOscillator()
          b.frequency.setValueAtTime(freq * 2.76, t)
          if (o.glide) {
            b.frequency.exponentialRampToValueAtTime(
              o.glide * 2.76,
              t + dur * 0.6,
            )
          }
          b.connect(g2)
          b.start(t)
          b.stop(t + dur * 0.4 + 0.05)
        }
      },
      whoosh(from, to, o = {}) {
        const e = live()
        if (!e) return
        const { ctx, noise } = e
        const t = ctx.currentTime + 0.01 + (o.at ?? 0)
        const dur = Math.min(0.95, o.dur ?? 0.4)
        const src = ctx.createBufferSource()
        src.buffer = noise
        const bp = ctx.createBiquadFilter()
        bp.type = 'bandpass'
        bp.Q.value = 1.1
        bp.frequency.setValueAtTime(from, t)
        bp.frequency.exponentialRampToValueAtTime(to, t + dur)
        const g = ctx.createGain()
        const peak = (o.gain ?? 0.08) * vol.current
        g.gain.setValueAtTime(0.0001, t)
        g.gain.exponentialRampToValueAtTime(
          Math.max(0.0002, peak),
          t + dur * 0.35,
        )
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
        src.connect(bp).connect(g).connect(ctx.destination)
        src.start(t, Math.random() * 0.3)
        src.stop(t + dur + 0.05)
      },
      tick(o = {}) {
        const e = live()
        if (!e) return
        const { ctx, noise } = e
        const t = ctx.currentTime + 0.005 + (o.at ?? 0)
        const src = ctx.createBufferSource()
        src.buffer = noise
        const bp = ctx.createBiquadFilter()
        bp.type = 'bandpass'
        bp.frequency.value = o.freq ?? 3200
        bp.Q.value = 4
        const g = env(ctx, t, (o.gain ?? 0.09) * vol.current, 0.001, 0.03)
        src.connect(bp).connect(g).connect(ctx.destination)
        src.start(t, Math.random() * 0.5)
        src.stop(t + 0.05)
      },
    }
  }, [])
}

const ICONS = {
  grid: 'M120 56v48a16 16 0 0 1-16 16H56a16 16 0 0 1-16-16V56a16 16 0 0 1 16-16h48a16 16 0 0 1 16 16m80-16h-48a16 16 0 0 0-16 16v48a16 16 0 0 0 16 16h48a16 16 0 0 0 16-16V56a16 16 0 0 0-16-16m-96 96H56a16 16 0 0 0-16 16v48a16 16 0 0 0 16 16h48a16 16 0 0 0 16-16v-48a16 16 0 0 0-16-16m96 0h-48a16 16 0 0 0-16 16v48a16 16 0 0 0 16 16h48a16 16 0 0 0 16-16v-48a16 16 0 0 0-16-16',
  city: 'M239.73 208H224V96a16 16 0 0 0-16-16h-44a4 4 0 0 0-4 4v124h-16V32.41a16.43 16.43 0 0 0-6.16-13a16 16 0 0 0-18.72-.69L39.12 72A16 16 0 0 0 32 85.34V208H16.27A8.18 8.18 0 0 0 8 215.47a8 8 0 0 0 8 8.53h224a8 8 0 0 0 8-8.53a8.18 8.18 0 0 0-8.27-7.47M76 184a8 8 0 0 1-8.53 8a8.18 8.18 0 0 1-7.47-8.28v-15.45a8.19 8.19 0 0 1 7.47-8.27a8 8 0 0 1 8.53 8Zm0-56a8 8 0 0 1-8.53 8a8.19 8.19 0 0 1-7.47-8.28v-15.45a8.19 8.19 0 0 1 7.47-8.27a8 8 0 0 1 8.53 8Zm40 56a8 8 0 0 1-8.53 8a8.18 8.18 0 0 1-7.47-8.26v-15.47a8.19 8.19 0 0 1 7.47-8.26a8 8 0 0 1 8.53 8Zm0-56a8 8 0 0 1-8.53 8a8.19 8.19 0 0 1-7.47-8.26v-15.47a8.19 8.19 0 0 1 7.47-8.26a8 8 0 0 1 8.53 8Z',
  flame:
    'M173.79 51.48a221.3 221.3 0 0 0-41.67-34.34a8 8 0 0 0-8.24 0a221.3 221.3 0 0 0-41.67 34.34C54.59 80.48 40 112.47 40 144a88 88 0 0 0 176 0c0-31.53-14.59-63.52-42.21-92.52M96 184c0-27.67 22.53-47.28 32-54.3c9.48 7 32 26.63 32 54.3a32 32 0 0 1-64 0',
  trophy:
    'M232 64h-24V48a8 8 0 0 0-8-8H56a8 8 0 0 0-8 8v16H24A16 16 0 0 0 8 80v16a40 40 0 0 0 40 40h3.65A80.13 80.13 0 0 0 120 191.61V216H96a8 8 0 0 0 0 16h64a8 8 0 0 0 0-16h-24v-24.42c31.94-3.23 58.44-25.64 68.08-55.58H208a40 40 0 0 0 40-40V80a16 16 0 0 0-16-16M48 120a24 24 0 0 1-24-24V80h24v32q0 4 .39 8Zm184-24a24 24 0 0 1-24 24h-.5a82 82 0 0 0 .5-8.9V80h24Z',
  star: 'M240 128a15.79 15.79 0 0 1-10.5 15l-63.44 23.07L143 229.5a16 16 0 0 1-30 0l-23.06-63.44L26.5 143a16 16 0 0 1 0-30l63.44-23.06L113 26.5a16 16 0 0 1 30 0l23.07 63.44L229.5 113a15.79 15.79 0 0 1 10.5 15',
} as const

function Ico({ d, size }: { d: string; size: number }) {
  return (
    <svg
      viewBox="0 0 256 256"
      width={size}
      height={size}
      style={{ display: 'block' }}
      aria-hidden="true"
    >
      <path fill="currentColor" d={d} />
    </svg>
  )
}

const DEFAULT_PALETTE: [string, string, string, string, string] = [
  '#162036',
  '#4a3216',
  '#8a5214',
  '#d97706',
  '#f59e0b',
]

const MON = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const
const DAY_MS = 86_400_000

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function demoData(end: Date) {
  const r = rng(2026)
  const n = 364
  const out: Array<number> = []
  for (let i = 0; i < n; i++) {
    const d = new Date(end.getTime() - (n - 1 - i) * DAY_MS)
    const dow = d.getDay()
    const season = 0.55 + 0.45 * Math.sin(i / 40 + 1)
    const busy = (dow === 0 || dow === 6 ? 0.35 : 1) * season
    const v =
      r() < 0.78 * busy || i > n - 14
        ? Math.max(1, Math.round(busy * (1 + r() * 4)))
        : 0
    out.push(v)
  }
  return out
}

type Cell = { w: number; d: number; v: number; date: Date; lvl: number }
type Pt = [number, number]

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16)
  const f = (c: number) =>
    Math.max(
      0,
      Math.min(255, Math.round(k >= 1 ? c + (255 - c) * (k - 1) : c * k)),
    )
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`
}

const mix = (a: string, b: string, t: number) => {
  if (t <= 0.001) return a
  const x = parseInt(a.slice(1), 16)
  const y = parseInt(b.slice(1), 16)
  const ch = (s: number) =>
    Math.round(((x >> s) & 255) + (((y >> s) & 255) - ((x >> s) & 255)) * t)
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0')}`
}

const inPoly = (x: number, y: number, p: Array<Pt>) => {
  let c = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const pi = p.at(i)
    const pj = p.at(j)
    if (!pi || !pj) continue
    if (
      pi[1] > y !== pj[1] > y &&
      x < ((pj[0] - pi[0]) * (y - pi[1])) / (pj[1] - pi[1]) + pi[0]
    ) {
      c = !c
    }
  }
  return c
}

const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
const longDate = (d: Date) =>
  `${WD.at(d.getDay()) ?? ''}, ${MON.at(d.getMonth()) ?? ''} ${d.getDate()}`

/**
 * Interactive 52-week contribution heatmap that morphs into an isometric 3D city.
 */
export default function ContributionSkyline({
  title = 'Engineering Commit Skyline',
  data,
  endDate,
  palette = DEFAULT_PALETTE,
  noun = ['commit', 'commits'],
  defaultSkyline = false,
  sound = false,
  volume = 0.7,
  autoplay = false,
  getContextLabel,
  className = '',
}: ContributionSkylineProps) {
  const reduce = Boolean(useReducedMotion())
  const [soundOn, setSoundOn] = useState(sound)
  const sfx = useSound(soundOn, volume)
  const uid = useId().replace(/:/g, '')
  const rootRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const cvRef = useRef<HTMLCanvasElement>(null)
  const inView = useInView(rootRef, { margin: '100px' })
  const seen = useInView(rootRef, { once: true, amount: 0.2 })
  const touched = useRef(false)
  const [end] = useState(() => endDate ?? new Date())
  const series = useMemo(() => data ?? demoData(end), [data, end])
  const [sky, setSky] = useState(defaultSkyline)
  const [w, setW] = useState(720)
  const [hover, setHover] = useState<number | null>(null)
  const [streak, setStreak] = useState<'long' | 'now' | 'best' | null>(null)
  const [tip, setTip] = useState<{ x: number; y: number } | null>(null)

  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const updateWidth = () => setW(el.getBoundingClientRect().width)
    updateWidth()
    const ro = new ResizeObserver(updateWidth)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const narrow = w < 540
  const tiny = w < 380
  const WEEKS = narrow ? 26 : 53

  const { cells, total, longest, current, best, max } = useMemo(() => {
    const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate())
    const lastRow = endDay.getDay()
    const count = (WEEKS - 1) * 7 + lastRow + 1
    const start = new Date(endDay.getTime() - (count - 1) * DAY_MS)
    const vals = series.slice(-count)
    while (vals.length < count) vals.unshift(0)

    const sorted = vals.filter((v) => v > 0).sort((a, b) => a - b)
    const q = (f: number) =>
      sorted.at(Math.min(sorted.length - 1, Math.floor(sorted.length * f))) ?? 1
    const cut0 = q(0.25)
    const cut1 = q(0.5)
    const cut2 = q(0.75)

    const builtCells: Array<Cell> = vals.map((v, i) => {
      const date = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() + i,
      )
      const lvl = v <= 0 ? 0 : v <= cut0 ? 1 : v <= cut1 ? 2 : v <= cut2 ? 3 : 4
      return { w: Math.floor(i / 7), d: i % 7, v, date, lvl }
    })

    let longestRange = { from: 0, to: -1 }
    let run = 0
    for (let i = 0; i < builtCells.length; i++) {
      const cell = builtCells.at(i)
      run = cell && cell.v > 0 ? run + 1 : 0
      if (run > longestRange.to - longestRange.from + 1) {
        longestRange = { from: i - run + 1, to: i }
      }
    }

    let cur = 0
    for (let i = builtCells.length - 1; i >= 0; i--) {
      const cell = builtCells.at(i)
      if (!cell || cell.v <= 0) break
      cur++
    }

    let top = 0
    for (let i = 1; i < builtCells.length; i++) {
      const cell = builtCells.at(i)
      const bestCell = builtCells.at(top)
      if (cell && bestCell && cell.v > bestCell.v) top = i
    }

    return {
      cells: builtCells,
      total: vals.reduce((a, b) => a + b, 0),
      longest: longestRange,
      current: { from: builtCells.length - cur, to: builtCells.length - 1 },
      best: top,
      max: Math.max(1, ...vals),
    }
  }, [series, end, WEEKS])

  const inStreak = (i: number) =>
    streak === 'long'
      ? i >= longest.from && i <= longest.to
      : streak === 'now'
        ? i >= current.from && i <= current.to
        : streak === 'best'
          ? i === best
          : true

  const P = useMotionValue(defaultSkyline ? 1 : 0)
  const yaw = useMotionValue(0)
  const flatH = useMemo(() => {
    const left = narrow ? 26 : 32
    const pitch = (Math.min(w, 980) - (narrow ? 32 : 48) - left) / WEEKS
    return Math.max(108, Math.round(pitch * 7 + 30))
  }, [w, narrow, WEEKS])
  const skyH = narrow ? Math.round(Math.min(265, (w - 32) * 0.56 + 34)) : 310
  const H = useMotionValue(defaultSkyline ? skyH : flatH)

  useEffect(() => {
    const update = () =>
      H.set(flatH + (skyH - flatH) * ease(Math.min(1, P.get() * 1.4)))
    update()
    return P.on('change', update)
  }, [P, H, flatH, skyH])

  const geom = useRef<{
    tops: Array<Array<Pt>>
    sides: Array<Array<Array<Pt>>>
    order: Array<number>
  }>({
    tops: [],
    sides: [],
    order: [],
  })

  const state = useRef({
    hover,
    streakOn: streak !== null,
    inStreak,
    cells,
    max,
    palette,
    WEEKS,
    narrow,
  })
  state.current = {
    hover,
    streakOn: streak !== null,
    inStreak,
    cells,
    max,
    palette,
    WEEKS,
    narrow,
  }

  const glow = useRef<Array<number>>([])
  const lift = useRef<Array<number>>([])
  const tipEl = useRef<HTMLDivElement>(null)
  const tipPos = useRef({ x: 0, y: 0 })
  const scheduleDrawRef = useRef<() => void>(() => {})

  const toggle = (to: boolean) => {
    if (to === sky) return
    setSky(to)
    setHover(null)
    setTip(null)
    if (reduce) {
      P.set(to ? 1 : 0)
      scheduleDrawRef.current()
      return
    }
    animate(P, to ? 1 : 0, {
      duration: to ? 1.85 : 1.05,
      ease: to ? [0.33, 0, 0.2, 1] : [0.5, 0, 0.3, 1],
    })
    if (!to) animate(yaw, 0, { duration: 1.05, ease: [0.5, 0, 0.3, 1] })
    scheduleDrawRef.current()

    if (to) {
      sfx.whoosh(300, 1400, { dur: 0.9, gain: 0.05 })
      ;[523, 659, 784, 1047].forEach((f, i) =>
        sfx.note(f, { at: 0.25 + i * 0.16, dur: 0.5, gain: 0.045, bell: 0.4 }),
      )
    } else {
      sfx.whoosh(1400, 300, { dur: 0.6, gain: 0.04 })
    }
  }

  // Dirty-frame on-demand canvas draw loop (zero idle CPU/GPU cost)
  useEffect(() => {
    const cv = cvRef.current
    if (!cv || !inView) return
    const ctx = cv.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let raf = 0
    let last = performance.now()
    const t0 = performance.now()
    let prevP = P.get()
    let prevYaw = yaw.get()

    const schedule = () => {
      if (document.hidden || raf !== 0) return
      last = performance.now()
      raf = requestAnimationFrame(draw)
    }
    scheduleDrawRef.current = schedule

    const draw = (now: number) => {
      raf = 0
      if (document.hidden) return

      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      const st = state.current
      const cw = cv.clientWidth
      const ch = cv.clientHeight
      if (cw <= 0 || ch <= 0) return

      if (
        cv.width !== Math.round(cw * dpr) ||
        cv.height !== Math.round(ch * dpr)
      ) {
        cv.width = Math.round(cw * dpr)
        cv.height = Math.round(ch * dpr)
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cw, ch)

      const p = P.get()
      const currentYaw = yaw.get()
      const pMoving = Math.abs(p - prevP) > 0.0004
      const yawMoving = Math.abs(currentYaw - prevYaw) > 0.0004
      prevP = p
      prevYaw = currentYaw

      const e = ease(p)
      const a = ((-14 * e + currentYaw * e) * Math.PI) / 180
      const b = (52 * e * Math.PI) / 180
      const ca = Math.cos(a)
      const sa = Math.sin(a)
      const cb = Math.cos(b)
      const sb = Math.sin(b)
      const Wk = st.WEEKS
      const gx = Wk / 2
      const gy = 3.5

      const proj = (x: number, y: number, z: number): Pt => {
        const X = x - gx
        const Y = y - gy
        const xr = X * ca - Y * sa
        const yr = X * sa + Y * ca
        return [xr, yr * cb - z * sb]
      }
      const depth = (x: number, y: number) => (x - gx) * sa + (y - gy) * ca

      const zMax = 4.9 * e
      const corners = [
        proj(0, 0, 0),
        proj(Wk, 0, 0),
        proj(0, 7, 0),
        proj(Wk, 7, 0),
        proj(0, 0, zMax),
        proj(Wk, 0, zMax),
        proj(0, 7, zMax),
        proj(Wk, 7, zMax),
      ]
      let x0 = Infinity
      let x1 = -Infinity
      let y0 = Infinity
      let y1 = -Infinity
      for (const [cx0, cy0] of corners) {
        x0 = Math.min(x0, cx0)
        x1 = Math.max(x1, cx0)
        y0 = Math.min(y0, cy0)
        y1 = Math.max(y1, cy0)
      }

      const padL = st.narrow ? 26 : 32
      const padB = 22
      const S = Math.min(
        (cw - padL - 4) / (x1 - x0),
        (ch - padB - 6) / (y1 - y0),
      )
      const ox = padL + (cw - padL - 4 - (x1 - x0) * S) / 2 - x0 * S
      const oy = 4 + (ch - padB - 6 - (y1 - y0) * S) / 2 - y0 * S
      const scr = (x: number, y: number, z: number): Pt => {
        const [u, v] = proj(x, y, z)
        return [ox + u * S, oy + v * S]
      }

      // Dark architectural floor plane under 3D towers
      if (e > 0.02) {
        const ground = [
          scr(-0.4, -0.4, 0),
          scr(Wk + 0.4, -0.4, 0),
          scr(Wk + 0.4, 7.4, 0),
          scr(-0.4, 7.4, 0),
        ]
        ctx.save()
        ctx.globalAlpha = 0.85 * e
        ctx.fillStyle = '#070b14'
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)'
        ctx.shadowBlur = 24
        ctx.shadowOffsetY = 10
        ctx.beginPath()
        ground.forEach(([px, py], idx) =>
          idx ? ctx.lineTo(px, py) : ctx.moveTo(px, py),
        )
        ctx.closePath()
        ctx.fill()
        ctx.restore()
      }

      const cellList = st.cells
      const n = cellList.length
      if (glow.current.length !== n) glow.current = cellList.map(() => 1)
      if (lift.current.length !== n) lift.current = cellList.map(() => 0)

      const order = cellList
        .map((_, idx) => idx)
        .sort((i, j) => {
          const ci = cellList.at(i)
          const cj = cellList.at(j)
          if (!ci || !cj) return 0
          return depth(ci.w + 0.5, ci.d + 0.5) - depth(cj.w + 0.5, cj.d + 0.5)
        })

      const tops: Array<Array<Pt>> = new Array(n)
      const sides: Array<Array<Array<Pt>>> = new Array(n)
      const gap = 0.16 + 0.04 * e
      const appear = reduce ? 1 : Math.min(1, (now - t0) / 650)
      let cellsMoving = appear < 0.999

      const faces: Array<[number, number, number]> = [
        [1, 0, 0.74],
        [-1, 0, 0.9],
        [0, 1, 0.62],
        [0, -1, 0.95],
      ]

      for (const i of order) {
        const c = cellList.at(i)
        if (!c) continue
        const wantGlow = st.streakOn
          ? st.inStreak(i)
            ? 1
            : 0.14
          : st.hover !== null
            ? i === st.hover
              ? 1
              : 0.75
            : 1
        const wantLift = i === st.hover ? 1 : 0
        const curGlow = glow.current.at(i) ?? 1
        const curLift = lift.current.at(i) ?? 0

        const nextGlow = reduce
          ? wantGlow
          : curGlow + (wantGlow - curGlow) * Math.min(1, dt * 11)
        const nextLift = reduce
          ? wantLift
          : curLift + (wantLift - curLift) * Math.min(1, dt * 13)
        glow.current[i] = nextGlow
        lift.current[i] = nextLift

        if (
          Math.abs(wantGlow - nextGlow) > 0.004 ||
          Math.abs(wantLift - nextLift) > 0.004
        ) {
          cellsMoving = true
        }

        const wave = ease(
          Math.min(1, Math.max(0, p * 1.45 - (c.w / Wk) * 0.45)),
        )
        const rel = c.v > 0 ? Math.pow(c.v / st.max, 0.58) : 0
        const hgt =
          (c.v > 0 ? 0.28 + rel * 4.62 : 0.06) * wave + nextLift * 0.35 * e

        const xa = c.w + gap / 2
        const xb = c.w + 1 - gap / 2
        const ya = c.d + gap / 2
        const yb = c.d + 1 - gap / 2
        const top: Array<Pt> = [
          scr(xa, ya, hgt),
          scr(xb, ya, hgt),
          scr(xb, yb, hgt),
          scr(xa, yb, hgt),
        ]
        tops[i] = top
        const gl = nextGlow * appear
        const palColor = st.palette.at(c.lvl) ?? st.palette[0]
        const base = mix(palColor, '#131b2e', 1 - gl)
        sides[i] = []
        ctx.globalAlpha = appear

        if (hgt > 0.02 && e > 0.01) {
          for (const [nx, ny, k] of faces) {
            if (nx * sa + ny * ca <= 0.001) continue
            const q: Array<Pt> =
              nx === 1
                ? [
                    scr(xb, ya, hgt),
                    scr(xb, yb, hgt),
                    scr(xb, yb, 0),
                    scr(xb, ya, 0),
                  ]
                : nx === -1
                  ? [
                      scr(xa, yb, hgt),
                      scr(xa, ya, hgt),
                      scr(xa, ya, 0),
                      scr(xa, yb, 0),
                    ]
                  : ny === 1
                    ? [
                        scr(xb, yb, hgt),
                        scr(xa, yb, hgt),
                        scr(xa, yb, 0),
                        scr(xb, yb, 0),
                      ]
                    : [
                        scr(xa, ya, hgt),
                        scr(xb, ya, hgt),
                        scr(xb, ya, 0),
                        scr(xa, ya, 0),
                      ]
            sides[i].push(q)
            const grad = ctx.createLinearGradient(
              q[0][0],
              q[0][1],
              q[3][0],
              q[3][1],
            )
            grad.addColorStop(0, shade(base, k))
            grad.addColorStop(1, shade(base, k * 0.72))
            ctx.fillStyle = grad
            ctx.beginPath()
            q.forEach(([px, py], j) =>
              j ? ctx.lineTo(px, py) : ctx.moveTo(px, py),
            )
            ctx.closePath()
            ctx.fill()
          }
        }

        const r = (2.4 * (1 - e) + 0.6) * Math.min(1, S / 14)
        const centerX = (top[0][0] + top[2][0]) / 2
        const centerY = (top[0][1] + top[2][1]) / 2
        ctx.fillStyle = shade(base, 1 + 0.1 * e)
        ctx.strokeStyle = ctx.fillStyle
        ctx.lineJoin = 'round'
        ctx.lineWidth = r * 2
        const span = Math.max(
          1,
          Math.hypot(top[2][0] - top[0][0], top[2][1] - top[0][1]),
        )
        const ins = Math.min(0.45, (2.83 * r) / span)
        ctx.beginPath()
        top.forEach(([px, py], j) => {
          const rx = px + (centerX - px) * ins
          const ry = py + (centerY - py) * ins
          if (j) ctx.lineTo(rx, ry)
          else ctx.moveTo(rx, ry)
        })
        ctx.closePath()
        ctx.fill()
        ctx.stroke()

        if (e > 0.2 && c.v > 0) {
          ctx.globalAlpha = gl * 0.35 * e
          ctx.strokeStyle = '#ffffff'
          ctx.lineWidth = 0.8
          ctx.beginPath()
          ctx.moveTo(top[3][0], top[3][1])
          ctx.lineTo(top[0][0], top[0][1])
          ctx.lineTo(top[1][0], top[1][1])
          ctx.stroke()
        }

        if (i === st.hover) {
          ctx.globalAlpha = 1
          ctx.strokeStyle = '#f4f6fb'
          ctx.lineWidth = 1.6
          ctx.beginPath()
          top.forEach(([px, py], j) =>
            j ? ctx.lineTo(px, py) : ctx.moveTo(px, py),
          )
          ctx.closePath()
          ctx.stroke()
        }
      }

      ctx.globalAlpha = 1
      geom.current = { tops, sides, order }

      // Ground month & weekday labels
      ctx.fillStyle = '#8b97b1'
      ctx.font = `500 ${st.narrow ? 9.5 : 10.5}px 'JetBrains Mono', monospace`
      ctx.textBaseline = 'middle'
      let lastMonth = -1
      const firstCell = cellList.at(0)
      for (const c of cellList) {
        if (c.d !== 0 && !(c.w === 0 && firstCell && c.d === firstCell.d)) {
          continue
        }
        const m = c.date.getMonth()
        if (m === lastMonth) continue
        lastMonth = m
        if (c.w > Wk - 2) continue
        const [mx, my] = scr(c.w + 0.1, 7.75 + 0.25 * e, 0)
        ctx.textAlign = 'left'
        ctx.globalAlpha = 0.78 - 0.18 * e
        ctx.fillText(MON.at(m) ?? '', mx, my)
      }
      ctx.textAlign = 'right'
      for (const d of [1, 3, 5]) {
        const [wx, wy] = scr(-0.35, d + 0.5, 0)
        ctx.globalAlpha = 0.78 - 0.52 * e
        ctx.fillText(WD.at(d) ?? '', wx - 2, wy)
      }
      ctx.globalAlpha = 1

      const hv = st.hover
      if (hv !== null) {
        const tp = tops.at(hv)
        if (tp) {
          const tx = (tp[0][0] + tp[1][0] + tp[2][0] + tp[3][0]) / 4
          const ty = Math.min(tp[0][1], tp[1][1], tp[2][1], tp[3][1])
          tipPos.current = { x: tx, y: ty }
          tipEl.current?.style.setProperty(
            'transform',
            `translate(${tx}px, ${ty - 8}px) translate(-50%, -100%)`,
          )
        }
      }

      if (pMoving || yawMoving || cellsMoving) {
        raf = requestAnimationFrame(draw)
      }
    }

    const unsubP = P.on('change', schedule)
    const unsubYaw = yaw.on('change', schedule)
    const onVisibility = () => {
      if (document.hidden && raf !== 0) {
        cancelAnimationFrame(raf)
        raf = 0
      } else if (!document.hidden) {
        schedule()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    schedule()
    return () => {
      if (raf !== 0) cancelAnimationFrame(raf)
      unsubP()
      unsubYaw()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [inView, P, yaw, reduce])

  // Trigger a redraw whenever React state or dimensions affecting cells/palette change
  useEffect(() => {
    scheduleDrawRef.current()
  }, [hover, streak, cells, palette, WEEKS, narrow, flatH, skyH])

  const pickAt = (x: number, y: number) => {
    const { tops, sides, order } = geom.current
    for (let k = order.length - 1; k >= 0; k--) {
      const i = order.at(k)
      if (i === undefined) continue
      const top = tops.at(i)
      if (top && inPoly(x, y, top)) return i
      for (const q of sides.at(i) ?? []) {
        if (inPoly(x, y, q)) return i
      }
    }
    return null
  }

  const drag = useRef<{
    x: number
    yaw: number
    id: number
    moved: boolean
    t: number
    v: number
  } | null>(null)

  const setHoverCell = (i: number | null) => {
    setHover((h) => {
      if (i !== null && i !== h) {
        const target = cells.at(i)
        sfx.tick({ freq: 2200 + (target?.lvl ?? 0) * 300, gain: 0.03 })
      }
      return i
    })
    setTip(i === null ? null : { x: 0, y: 0 })
    scheduleDrawRef.current()
  }

  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const r = boxRef.current?.getBoundingClientRect()
    if (!r) return
    const dg = drag.current
    if (dg && dg.id === e.pointerId && sky) {
      const dx = e.clientX - dg.x
      if (Math.abs(dx) > 3) dg.moved = true
      if (dg.moved) {
        const now = performance.now()
        const ny = Math.max(-40, Math.min(40, dg.yaw + dx * 0.32))
        dg.v = ((ny - yaw.get()) / Math.max(1, now - dg.t)) * 1000
        dg.t = now
        yaw.set(ny)
        setHoverCell(null)
        scheduleDrawRef.current()
        return
      }
    }
    if (e.pointerType === 'mouse' || !sky) {
      setHoverCell(pickAt(e.clientX - r.left, e.clientY - r.top))
    }
  }

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    touched.current = true
    if (!sky) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = {
      x: e.clientX,
      yaw: yaw.get(),
      id: e.pointerId,
      moved: false,
      t: performance.now(),
      v: 0,
    }
  }

  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    const dg = drag.current
    drag.current = null
    if (!dg || dg.id !== e.pointerId) return
    if (dg.moved) {
      const to = Math.max(-40, Math.min(40, yaw.get() + dg.v * 0.18))
      animate(yaw, to, {
        type: 'spring',
        velocity: dg.v,
        stiffness: 90,
        damping: 20,
      })
      scheduleDrawRef.current()
    } else {
      const r = boxRef.current?.getBoundingClientRect()
      if (r) setHoverCell(pickAt(e.clientX - r.left, e.clientY - r.top))
    }
  }

  const onKey = (e: RKeyboardEvent<HTMLDivElement>) => {
    const n = cells.length
    let i = hover ?? n - 1
    if (e.key === 'ArrowLeft') i -= 7
    else if (e.key === 'ArrowRight') i += 7
    else if (e.key === 'ArrowUp') i -= 1
    else if (e.key === 'ArrowDown') i += 1
    else if (e.key === 'Home') i = 0
    else if (e.key === 'End') i = n - 1
    else if (e.key === 'Escape') {
      setHoverCell(null)
      return
    } else return
    e.preventDefault()
    touched.current = true
    setHoverCell(Math.max(0, Math.min(n - 1, i)))
  }

  const ap = useRef({ toggle, setStreak, setHoverCell })
  ap.current = { toggle, setStreak, setHoverCell }

  useEffect(() => {
    if (!autoplay || !inView || reduce) return
    let alive = true
    const timers: Array<ReturnType<typeof setTimeout>> = []
    let sway: { stop: () => void } | null = null
    const at = (ms: number, f: () => void) =>
      timers.push(setTimeout(() => alive && !touched.current && f(), ms))
    const loop = () => {
      at(1600, () => ap.current.toggle(true))
      at(3800, () => {
        sway = animate(yaw, [0, 22, -18, 0], {
          duration: 7,
          ease: 'easeInOut',
        })
        scheduleDrawRef.current()
      })
      at(5600, () => ap.current.setStreak('now'))
      at(8000, () => ap.current.setStreak(null))
      at(11400, () => ap.current.toggle(false))
      at(13400, () => ap.current.setStreak('long'))
      at(15400, () => ap.current.setStreak(null))
      at(16400, loop)
    }
    loop()
    return () => {
      alive = false
      timers.forEach(clearTimeout)
      sway?.stop()
    }
  }, [autoplay, inView, reduce, yaw])

  const hc = hover !== null ? (cells.at(hover) ?? null) : null
  const bestCell = cells.at(best)
  const daysCount = (range: { from: number; to: number }) =>
    Math.max(0, range.to - range.from + 1)

  const chips: Array<{
    id: 'long' | 'now' | 'best'
    icon: string
    label: string
    value: string
  }> = [
    {
      id: 'now',
      icon: ICONS.flame,
      label: 'Current streak',
      value: `${daysCount(current)} days`,
    },
    {
      id: 'long',
      icon: ICONS.trophy,
      label: 'Longest streak',
      value: `${daysCount(longest)} days`,
    },
    {
      id: 'best',
      icon: ICONS.star,
      label: 'Busiest day',
      value: `${bestCell?.v ?? 0} on ${MON.at(bestCell?.date.getMonth() ?? 0) ?? ''} ${bestCell?.date.getDate() ?? 0}`,
    },
  ]

  const contextLabel = hc ? getContextLabel?.(hc.date) : undefined

  return (
    <div
      ref={rootRef}
      className={`relative w-full overflow-hidden rounded-[22px] border border-[color-mix(in_srgb,var(--fg,rgb(244_246_251))_14%,transparent)] bg-[#0c101d]/90 text-[#f4f6fb] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65)] ${narrow ? 'p-4' : 'p-6'} ${className}`}
      onPointerDownCapture={() => (touched.current = true)}
      onKeyDownCapture={() => (touched.current = true)}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3
            className={`truncate font-display font-semibold tracking-[-0.025em] text-[#f4f6fb] ${narrow ? 'text-[18px]' : 'text-[21px]'}`}
          >
            {title}
          </h3>
          <p className="mt-0.5 truncate font-mono text-[11.5px] text-[#9aa6be]">
            <b className="font-semibold tabular-nums text-[#f4f6fb]">
              {total.toLocaleString('en-US')}
            </b>{' '}
            {narrow
              ? 'in the last 6 months'
              : `${noun[1]} in the last 52 weeks`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !soundOn
              if (next) unlockAudio()
              setSoundOn(next)
            }}
            aria-label={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundOn ? 'Sound on' : 'Sound muted'}
            className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-[#12192d] text-[#9aa6be] transition-colors hover:border-white/25 hover:text-white"
          >
            {soundOn ? (
              <Volume2 className="h-3.5 w-3.5 text-[#38bdf8]" aria-hidden />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden />
            )}
          </button>

          <div
            role="radiogroup"
            aria-label="Contribution view mode"
            className="relative flex shrink-0 rounded-full border border-white/10 bg-[#080c17] p-[3px]"
          >
            {[
              { on: false, label: 'Grid', icon: ICONS.grid },
              { on: true, label: 'Skyline', icon: ICONS.city },
            ].map((option) => {
              const active = option.on === sky
              return (
                <button
                  key={option.label}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => toggle(option.on)}
                  onKeyDown={(e) => {
                    if (
                      [
                        'ArrowLeft',
                        'ArrowRight',
                        'ArrowUp',
                        'ArrowDown',
                      ].includes(e.key)
                    ) {
                      e.preventDefault()
                      toggle(!sky)
                      const sib = e.currentTarget.parentElement?.children[
                        sky ? 0 : 1
                      ] as HTMLElement | undefined
                      sib?.focus()
                    }
                  }}
                  className={`relative isolate z-0 flex items-center gap-1.5 rounded-full px-3 py-[5px] font-mono text-[11.5px] font-medium uppercase tracking-[0.06em] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#38bdf8]/60 ${
                    active
                      ? 'text-[#05070e]'
                      : 'text-[#9aa6be] hover:text-white'
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId={`${uid}-seg`}
                      className="absolute inset-0 -z-10 rounded-full bg-[#f4f6fb]"
                      transition={
                        reduce
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 520, damping: 38 }
                      }
                    />
                  ) : null}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <Ico d={option.icon} size={13} />
                    {!tiny ? option.label : null}
                    {tiny ? (
                      <span className="sr-only">{option.label}</span>
                    ) : null}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </header>

      <motion.div
        ref={boxRef}
        tabIndex={0}
        role="img"
        aria-label={`${title}: ${total} ${noun[1]}. Use arrow keys to inspect each day.`}
        className={`relative mt-4 select-none rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]/50 ${
          sky ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
        } touch-pan-y`}
        style={{ height: H }}
        initial={false}
        animate={seen ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        onPointerMove={onMove}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={() => {
          drag.current = null
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse' && !drag.current) setHoverCell(null)
        }}
        onKeyDown={onKey}
        onBlur={() => setHoverCell(null)}
      >
        <canvas
          ref={cvRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        />
        <div
          ref={tipEl}
          className="pointer-events-none absolute top-0 left-0 z-10"
          style={{
            transform: `translate(${tipPos.current.x}px, ${tipPos.current.y - 8}px) translate(-50%, -100%)`,
          }}
        >
          <AnimatePresence>
            {hc && tip ? (
              <motion.div
                key="tip"
                className="max-w-[230px] rounded-[11px] border border-white/15 bg-[#070b16]/95 px-3 py-2 text-[#f4f6fb] shadow-[0_14px_30px_-8px_rgba(0,0,0,0.7)]"
                initial={{ opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.96 }}
                transition={{ duration: 0.14 }}
              >
                <span className="block text-[12.5px] font-semibold tabular-nums">
                  {hc.v === 0
                    ? 'No commits recorded'
                    : `${hc.v} ${hc.v === 1 ? noun[0] : noun[1]}`}
                </span>
                <span className="mt-0.5 block font-mono text-[10.5px] text-[#9aa6be]">
                  {longDate(hc.date)}
                </span>
                {contextLabel ? (
                  <span className="mt-1 block truncate border-t border-white/10 pt-1 font-mono text-[10px] text-[#38bdf8]">
                    {contextLabel}
                  </span>
                ) : null}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </motion.div>

      <div
        className={`mt-4 flex flex-wrap items-center gap-2 ${
          narrow ? '' : 'justify-between'
        }`}
      >
        <div className="flex flex-wrap gap-2">
          {chips.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={streak === c.id}
              aria-label={`${c.label}: ${c.value}`}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setStreak(c.id)
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') setStreak(null)
              }}
              onFocus={() => setStreak(c.id)}
              onBlur={() => setStreak(null)}
              onClick={() => setStreak((s) => (s === c.id ? null : c.id))}
              className={`flex items-center gap-2 rounded-full border py-1.5 pr-3 pl-2 text-[12px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#38bdf8]/60 ${
                streak === c.id
                  ? 'border-[#38bdf8]/50 bg-[#18243f] text-white'
                  : 'border-white/10 bg-[#101729] text-[#d5deef] hover:border-white/20 hover:text-white'
              }`}
            >
              <span
                className={`grid h-5 w-5 place-items-center rounded-full ${
                  c.id === 'now'
                    ? 'text-[#f59e0b]'
                    : c.id === 'long'
                      ? 'text-[#fbbf24]'
                      : 'text-[#38bdf8]'
                } ${streak === c.id ? 'bg-white/15' : 'bg-[#080c17]'}`}
              >
                <Ico d={c.icon} size={11} />
              </span>
              {!tiny ? <span className="text-[#8b97b1]">{c.label}</span> : null}
              <span className="font-mono font-semibold tabular-nums">
                {tiny ? `${c.label.split(' ')[0] ?? ''} ${c.value}` : c.value}
              </span>
            </button>
          ))}
        </div>

        {!narrow ? (
          <div
            className="flex items-center gap-1.5 font-mono text-[10.5px] text-[#8b97b1]"
            aria-hidden="true"
          >
            <span>Less</span>
            {palette.map((c) => (
              <span
                key={c}
                className="h-[11px] w-[11px] rounded-[3px] border border-white/10"
                style={{ background: c }}
              />
            ))}
            <span>More</span>
          </div>
        ) : null}
      </div>
    </div>
  )
}
