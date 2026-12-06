import * as THREE from 'three'
import type { RefObject } from 'react'
import type { StageSyncState } from './types'
import { disposeObject3D } from './helpers'
import { createPlanetScene } from './scenes/planetScene'
import { clamp, damp } from '#/hooks/useFluidScroll'

type HardwareTier = 'low' | 'medium' | 'high'

interface TierConfig {
  maxDpr: number
  stars: number
  planetSegs: {
    planet: number
    shell: number
    asteroids: number
    ringDust: number
  }
}

const TIER_CONFIG: Record<HardwareTier, TierConfig> = {
  low: {
    maxDpr: 1,
    stars: 220,
    planetSegs: { planet: 32, shell: 24, asteroids: 200, ringDust: 320 },
  },
  medium: {
    maxDpr: 1.5,
    stars: 850,
    planetSegs: { planet: 52, shell: 36, asteroids: 520, ringDust: 850 },
  },
  high: {
    maxDpr: 1.75,
    stars: 1200,
    planetSegs: { planet: 64, shell: 48, asteroids: 860, ringDust: 1300 },
  },
}

const PLANET_BASE_SCALE = 1.18

function detectHardwareTier(): HardwareTier {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean }
    deviceMemory?: number
  }
  const isNarrow = window.innerWidth < 768
  const cores = nav.hardwareConcurrency || 8
  const mem = nav.deviceMemory ?? 8
  if (nav.connection?.saveData || isNarrow || cores <= 4 || mem <= 4) {
    return 'low'
  }
  if (window.innerWidth < 1280 || cores <= 6) {
    return 'medium'
  }
  return 'high'
}

export function initStage(
  canvas: HTMLCanvasElement,
  stageRef: RefObject<StageSyncState>,
): () => void {
  const tier = detectHardwareTier()
  const cfg = TIER_CONFIG[tier]

  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: tier !== 'low',
      alpha: true,
      powerPreference: 'high-performance',
    })
  } catch {
    canvas.style.display = 'none'
    return () => {}
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cfg.maxDpr))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.02

  const scene = new THREE.Scene()
  const baseFov = 40
  const cam = new THREE.PerspectiveCamera(baseFov, 1, 0.1, 320)
  cam.position.set(0, 0.35, 11.8)

  const starCount = cfg.stars
  const sp = new Float32Array(starCount * 3)
  for (let si = 0; si < starCount; si++) {
    const r = 14 + Math.random() * 68
    const a = Math.random() * Math.PI * 2
    const b = Math.acos(2 * Math.random() - 1)
    sp.set(
      [
        r * Math.sin(b) * Math.cos(a),
        r * Math.sin(b) * Math.sin(a),
        r * Math.cos(b) - 18,
      ],
      si * 3,
    )
  }
  const sg = new THREE.BufferGeometry()
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3))
  const starMat = new THREE.PointsMaterial({
    size: 0.1,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  })
  const stars = new THREE.Points(sg, starMat)
  scene.add(stars)

  const planetScene = createPlanetScene(cfg.planetSegs)
  scene.add(planetScene.group)

  const cFg = new THREE.Color(stageRef.current.fg)
  const tmpFg = new THREE.Color(stageRef.current.fg)
  let lastFgHex = stageRef.current.fg

  let planetVis = 0
  let mx = 0
  let my = 0
  let sx = 0
  let sy = 0
  let narrow = false
  let curFov = baseFov
  let contextLost = false

  const onPointerMove = (e: PointerEvent) => {
    mx = e.clientX / window.innerWidth - 0.5
    my = e.clientY / window.innerHeight - 0.5
  }

  const onResize = () => {
    const w = window.innerWidth
    const h = Math.max(1, window.innerHeight)
    const a = w / h
    renderer.setSize(w, h, false)
    cam.aspect = a
    narrow = w < 960
    cam.position.z = narrow
      ? Math.min(18.5, 11.8 + (1 / a - 1) * 3.0)
      : 11.8
    cam.updateProjectionMatrix()
  }

  const onContextLost = (e: Event) => {
    e.preventDefault()
    contextLost = true
    if (rafId !== 0) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
  }

  const onContextRestored = () => {
    contextLost = false
    if (!document.hidden && rafId === 0) {
      lastT = performance.now()
      rafId = requestAnimationFrame(renderLoop)
    }
  }

  canvas.addEventListener('webglcontextlost', onContextLost)
  canvas.addEventListener('webglcontextrestored', onContextRestored)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('resize', onResize)
  onResize()

  const clock = new THREE.Clock()
  let lastT = performance.now()
  let rafId = 0

  const renderLoop = (now: number) => {
    if (document.hidden || contextLost) {
      rafId = 0
      return
    }
    const dt = Math.min(0.08, (now - lastT) / 1000)
    lastT = now
    const t = clock.getElapsedTime()
    const want = stageRef.current
    const reduced = want.reducedMotion

    if (want.fg !== lastFgHex) {
      lastFgHex = want.fg
      tmpFg.set(want.fg)
    }
    cFg.lerp(tmpFg, 1 - Math.exp(-5 * dt))
    starMat.color.copy(cFg)
    starMat.opacity = want.scene === 0 ? 0.72 : want.progress < 0.08 ? 0 : 0.24

    sx = damp(sx, mx, 4, dt)
    sy = damp(sy, my, 4, dt)

    const pullNorm = reduced ? 0 : want.overscrollPull
    const targetFov = baseFov + pullNorm * 1.6
    if (Math.abs(targetFov - curFov) > 0.005) {
      curFov = damp(curFov, targetFov, 12, dt)
      cam.fov = curFov
      cam.updateProjectionMatrix()
    }

    const wantPlanet = want.scene === 0 ? 1 : 0
    planetVis = damp(planetVis, wantPlanet, wantPlanet ? 5 : 8, dt)
    const showPlanet = planetVis > 0.008
    planetScene.group.visible = showPlanet

    if (showPlanet) {
      const ease = planetVis * planetVis * (3 - 2 * planetVis)
      const scaleVal = Math.max(
        0.0001,
        ease * PLANET_BASE_SCALE * (narrow ? 0.68 : 1),
      )
      planetScene.group.scale.setScalar(scaleVal)
      planetScene.group.rotation.y =
        0.35 + (reduced ? 0 : t * 0.055 + sx * 0.42)
      planetScene.group.rotation.x = 0.06 + (reduced ? 0 : sy * 0.16)
      planetScene.update(t, reduced)
    }

    if (!reduced) {
      const velKick = clamp(want.scrollVel * 0.00012, -0.35, 0.35)
      stars.rotation.y = want.scrollY * 0.0003 + t * 0.006
      stars.rotation.x = want.scrollY * 0.00008 + velKick * 0.06
    }

    // Skip expensive fullscreen WebGL passes when both planet and starfield are invisible (e.g. Hero #b0)
    if (showPlanet || starMat.opacity > 0.01) {
      renderer.render(scene, cam)
    } else {
      renderer.clear()
    }
    rafId = requestAnimationFrame(renderLoop)
  }

  const onVisibilityChange = () => {
    if (document.hidden) {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    } else if (!contextLost && rafId === 0) {
      lastT = performance.now()
      rafId = requestAnimationFrame(renderLoop)
    }
  }

  document.addEventListener('visibilitychange', onVisibilityChange)
  rafId = requestAnimationFrame(renderLoop)

  return () => {
    if (rafId !== 0) cancelAnimationFrame(rafId)
    document.removeEventListener('visibilitychange', onVisibilityChange)
    canvas.removeEventListener('webglcontextlost', onContextLost)
    canvas.removeEventListener('webglcontextrestored', onContextRestored)
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('resize', onResize)
    disposeObject3D(scene)
    renderer.dispose()
  }
}
