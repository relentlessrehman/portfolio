import * as THREE from 'three'
import { mkCanvas, rrect, toTex, wrapText } from '../helpers'
import { MADAD_SAMPLE_DB } from '#/features/portfolio-v3/config/chapters'
import { damp } from '#/hooks/useFluidScroll'

interface SlideUserData {
  by: number
  paper: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>
  fm: THREE.MeshBasicMaterial
  lift: number
  dim: number
}

function seededRand(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return s - Math.floor(s)
}

export function createMadadScene() {
  const group = new THREE.Group()
  group.visible = false

  const makeSlideTex = (i: number) => {
    const c = mkCanvas(512, 308)
    const x = c.getContext('2d')
    const d = MADAD_SAMPLE_DB[i]
    if (!x) return toTex(c)

    const hdrCol = d.course.startsWith('CS220')
      ? '#0f5a54'
      : d.course.startsWith('CS250')
        ? '#1d3557'
        : '#7f1d3a'

    x.fillStyle = '#f8f9fc'
    x.fillRect(0, 0, 512, 308)
    x.fillStyle = hdrCol
    x.fillRect(0, 0, 512, 48)
    x.fillStyle = '#ffffff'
    x.font = '600 21px "Space Grotesk", sans-serif'
    x.fillText(d.course, 20, 31)
    x.fillStyle = '#111827'
    x.font = '600 29px "Space Grotesk", sans-serif'
    wrapText(x, d.title, 468)
      .slice(0, 3)
      .forEach((line, k) => {
        x.fillText(line, 20, 98 + k * 38)
      })

    x.fillStyle = '#dde1ea'
    ;[370, 310, 220].forEach((barW, k) => {
      rrect(x, 20, 214 + k * 19, barW, 7, 3)
      x.fill()
    })

    x.fillStyle = '#64748b'
    x.font = '500 15px "JetBrains Mono", monospace'
    x.fillText(d.location.toUpperCase(), 20, 290)
    return toTex(c)
  }

  const slideCards: Array<{
    group: THREE.Group
    data: SlideUserData
  }> = []

  MADAD_SAMPLE_DB.forEach((_, i) => {
    const cg = new THREE.Group()
    const paperMat = new THREE.MeshStandardMaterial({
      map: makeSlideTex(i),
      roughness: 0.65,
    })
    const paper = new THREE.Mesh(
      new THREE.BoxGeometry(2.38, 1.44, 0.04),
      paperMat,
    )
    const fm = new THREE.MeshBasicMaterial({
      color: 0xff3b5c,
      transparent: true,
      opacity: 0,
    })
    const frame = new THREE.Mesh(new THREE.PlaneGeometry(2.54, 1.6), fm)
    frame.position.z = -0.03
    cg.add(paper, frame)

    const col = i % 3
    const row = Math.floor(i / 3)
    const by = (0.5 - row) * 1.75 + 0.1
    cg.position.set((col - 1) * 2.65, by, 0)
    cg.rotation.y = (1 - col) * 0.18
    group.add(cg)

    slideCards.push({
      group: cg,
      data: {
        by,
        paper,
        fm,
        lift: 0,
        dim: 1,
      },
    })
  })

  // HNSW Vector Graph Nodes & Edges behind the slides
  const vecGroup = new THREE.Group()
  const vecPts: Array<THREE.Vector3> = []
  for (let vi = 0; vi < 26; vi++) {
    const vx = (seededRand(vi * 3 + 1) - 0.5) * 9.2
    const vy = (seededRand(vi * 3 + 2) - 0.5) * 4.8
    const vz = -1.2 - seededRand(vi * 3 + 3) * 1.8
    const vMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 12, 12),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.65,
      }),
    )
    vMesh.position.set(vx, vy, vz)
    vecGroup.add(vMesh)
    vecPts.push(new THREE.Vector3(vx, vy, vz))
  }

  const lineCoords: Array<number> = []
  for (let va = 0; va < vecPts.length; va++) {
    for (let vb = va + 1; vb < vecPts.length; vb++) {
      if (vecPts[va].distanceTo(vecPts[vb]) < 2.6) {
        lineCoords.push(
          vecPts[va].x,
          vecPts[va].y,
          vecPts[va].z,
          vecPts[vb].x,
          vecPts[vb].y,
          vecPts[vb].z,
        )
      }
    }
  }
  const lineGeo = new THREE.BufferGeometry()
  lineGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(lineCoords, 3),
  )
  const vecLineMat = new THREE.LineBasicMaterial({
    color: 0xff3b5c,
    transparent: true,
    opacity: 0.24,
  })
  const vecLines = new THREE.LineSegments(lineGeo, vecLineMat)
  vecGroup.add(vecLines)
  group.add(vecGroup)

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xff3b5c,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 0.06), beamMat)
  beam.position.z = 0.95
  group.add(beam)

  let lastTrigger = -1
  let beamT = 1

  return {
    group,
    redrawFonts() {
      slideCards.forEach((c, idx) => {
        const prev = c.data.paper.material.map
        c.data.paper.material.map = makeSlideTex(idx)
        c.data.paper.material.needsUpdate = true
        prev?.dispose()
      })
    },
    update(
      t: number,
      dt: number,
      hitIds: Array<number>,
      beamTrigger: number,
      accentColor: THREE.Color,
      reducedMotion: boolean,
    ) {
      if (beamTrigger !== lastTrigger) {
        lastTrigger = beamTrigger
        beamT = reducedMotion ? 1 : 0
      }

      const hasAny = hitIds.length > 0
      slideCards.forEach((c, idx) => {
        const u = c.data
        const hit = hitIds.includes(idx)
        const lt = hit ? 1 : 0
        const dtg = hasAny && !hit ? 0.34 : 1
        u.lift = damp(u.lift, lt, 7, dt)
        u.dim = damp(u.dim, dtg, 7, dt)
        c.group.position.z = u.lift * 1.15
        c.group.position.y = u.by + u.lift * 0.09
        c.group.scale.setScalar(1 + u.lift * 0.08)
        u.paper.material.color.setScalar(u.dim)
        u.fm.opacity = u.lift * 0.92
        u.fm.color.copy(accentColor)
      })

      if (!reducedMotion) {
        vecGroup.rotation.y = Math.sin(t * 0.25) * 0.08
      }
      vecLineMat.opacity = beamT < 1 ? 0.65 : 0.22

      if (beamT < 1) {
        beamT = Math.min(1, beamT + dt * 1.35)
        beam.position.y = -1.15 + beamT * 2.3
        beamMat.opacity = Math.sin(beamT * Math.PI) * 0.92
        beamMat.color.copy(accentColor)
      } else {
        beamMat.opacity = 0
      }
    },
  }
}
