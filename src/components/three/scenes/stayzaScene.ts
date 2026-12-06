import * as THREE from 'three'
import { addShadowPlane, castShadows, mkCanvas, toTex } from '../helpers'
import { damp } from '#/hooks/useFluidScroll'
import type { VerificationTier } from '../types'

export function createStayzaScene() {
  const group = new THREE.Group()
  group.visible = false

  const winC = mkCanvas(512, 512)
  const winEC = mkCanvas(512, 512)
  const winLit: Array<boolean> = Array.from(
    { length: 24 },
    (_, k) => (k * 37 + 13) % 10 < 7,
  )

  const drawWindows = () => {
    const a = winC.getContext('2d')
    const b = winEC.getContext('2d')
    if (!a || !b) return
    a.fillStyle = '#0d224f'
    a.fillRect(0, 0, 512, 512)
    b.fillStyle = '#000'
    b.fillRect(0, 0, 512, 512)
    const cols = 6
    const rows = 4
    const cw = 512 / cols
    const rh = 512 / rows
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const k = r * cols + c
        const x = c * cw + 14
        const y = r * rh + 18
        const w = cw - 28
        const h = rh - 36
        a.fillStyle = '#071430'
        a.fillRect(x - 4, y - 4, w + 8, h + 8)
        const g = a.createLinearGradient(x, y, x + w, y + h)
        g.addColorStop(0, '#2a4b8a')
        g.addColorStop(1, '#102145')
        a.fillStyle = winLit[k] ? '#ffe2b0' : g
        a.fillRect(x, y, w, h)
        a.fillStyle = '#071430'
        a.fillRect(x + w / 2 - 1.5, y, 3, h)
        if (winLit[k]) {
          b.fillStyle = '#ffb85c'
          b.fillRect(x, y, w, h)
        }
      }
    }
  }
  drawWindows()

  const winT = toTex(winC)
  const winET = toTex(winEC)
  const navyWall = new THREE.MeshStandardMaterial({
    color: 0x0d224f,
    roughness: 0.72,
    metalness: 0.12,
  })
  const facadeMat = new THREE.MeshStandardMaterial({
    map: winT,
    emissiveMap: winET,
    emissive: 0xffffff,
    emissiveIntensity: 1.05,
    roughness: 0.55,
  })
  const ivoryMat = new THREE.MeshStandardMaterial({
    color: 0xf4f6fb,
    roughness: 0.6,
  })
  const tealMat = new THREE.MeshStandardMaterial({
    color: 0x006c49,
    roughness: 0.45,
    metalness: 0.15,
  })

  const tower = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, 2.4), [
    navyWall,
    navyWall,
    ivoryMat,
    ivoryMat,
    facadeMat,
    facadeMat,
  ])
  group.add(tower)

  const wing = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 1.9), [
    navyWall,
    navyWall,
    ivoryMat,
    ivoryMat,
    facadeMat,
    facadeMat,
  ])
  wing.position.set(2.05, -0.58, -0.15)
  group.add(wing)

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.18, 3.6), ivoryMat)
  plinth.position.set(0.45, -1.78, 0)
  group.add(plinth)

  for (const y of [-0.56, 0.56, 1.72]) {
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(3.36, 0.08, 2.56),
      ivoryMat,
    )
    slab.position.y = y
    group.add(slab)
  }

  const roofStair = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.55, 0.9),
    ivoryMat,
  )
  roofStair.position.set(-0.85, 2.02, -0.35)
  group.add(roofStair)

  const solar = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.06, 0.75),
    new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      metalness: 0.7,
      roughness: 0.2,
    }),
  )
  solar.position.set(0.75, 1.92, -0.2)
  solar.rotation.x = 0.24
  group.add(solar)

  const garden = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.12, 1.45),
    tealMat,
  )
  garden.position.set(2.05, 0.58, -0.15)
  group.add(garden)

  const sgC = mkCanvas(512, 128)
  const drawSign = () => {
    const x = sgC.getContext('2d')
    if (!x) return
    x.fillStyle = '#4648d4'
    x.fillRect(0, 0, 512, 128)
    x.fillStyle = '#006c49'
    x.beginPath()
    x.arc(64, 64, 28, 0, Math.PI * 2)
    x.fill()
    x.strokeStyle = '#ffffff'
    x.lineWidth = 6
    x.beginPath()
    x.moveTo(52, 64)
    x.lineTo(61, 73)
    x.lineTo(78, 53)
    x.stroke()
    x.fillStyle = '#ffffff'
    x.font = '600 62px "Space Grotesk", sans-serif'
    x.fillText('stayza', 112, 85)
  }
  drawSign()
  const sgT = toTex(sgC)
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.44),
    new THREE.MeshStandardMaterial({
      map: sgT,
      emissiveMap: sgT,
      emissive: 0xffffff,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    }),
  )
  sign.position.set(0, -0.56, 1.29)
  group.add(sign)

  const grid = new THREE.GridHelper(11, 22, 0x4648d4, 0x94a3b8)
  grid.position.y = -1.87
  if (!Array.isArray(grid.material)) {
    grid.material.transparent = true
    grid.material.opacity = 0.22
  }
  group.add(grid)

  const rings: Array<{
    mesh: THREE.Mesh
    mat: THREE.MeshStandardMaterial
  }> = []
  ;[-1.15, 0.05, 1.25].forEach((y, i) => {
    const mat = new THREE.MeshStandardMaterial({
      color: 0x071638,
      emissive: i === 2 ? 0x006c49 : 0x4648d4,
      emissiveIntensity: 0,
      roughness: 0.25,
      metalness: 0.5,
    })
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(3.25 + i * 0.24, 0.055, 16, 160),
      mat,
    )
    mesh.rotation.x = Math.PI / 2
    mesh.position.y = y
    group.add(mesh)
    rings.push({ mesh, mat })
  })

  castShadows(group)
  addShadowPlane(group, -1.88)

  return {
    group,
    redrawFonts() {
      drawSign()
      sgT.needsUpdate = true
    },
    update(t: number, dt: number, tier: VerificationTier, reducedMotion: boolean) {
      rings.forEach((r, i) => {
        const on = i < tier
        r.mat.emissiveIntensity = damp(
          r.mat.emissiveIntensity,
          on ? 1.9 : 0,
          6,
          dt,
        )
        if (!reducedMotion) {
          r.mesh.rotation.z = t * 0.14 * (i + 1)
        }
      })
    },
  }
}
