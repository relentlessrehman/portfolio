import * as THREE from 'three'
import {
  addShadowPlane,
  castShadows,
  mkCanvas,
  rrShape,
  rrect,
  toTex,
} from '../helpers'
import type { PhoneMode } from '../types'

export function createPhoneScene() {
  const group = new THREE.Group()
  group.visible = false

  const bodyGeo = new THREE.ExtrudeGeometry(rrShape(2.04, 4.16, 0.34), {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 6,
    curveSegments: 24,
  })
  bodyGeo.center()
  group.add(
    new THREE.Mesh(
      bodyGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0x2d323e,
        metalness: 0.95,
        roughness: 0.24,
        clearcoat: 0.5,
        envMapIntensity: 1.0,
      }),
    ),
  )

  const bezel = new THREE.Mesh(
    new THREE.ShapeGeometry(rrShape(1.94, 4.04, 0.28), 24),
    new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.35 }),
  )
  bezel.position.z = 0.106
  group.add(bezel)

  const phoneC = mkCanvas(500, 1076)
  const phoneT = toTex(phoneC)
  const scr = new THREE.Mesh(
    new THREE.PlaneGeometry(1.84, 3.92),
    new THREE.MeshBasicMaterial({
      map: phoneT,
      transparent: true,
      toneMapped: false,
    }),
  )
  scr.position.z = 0.109
  group.add(scr)

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.84, 3.92),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      transparent: true,
      opacity: 0.07,
      clearcoat: 1,
      clearcoatRoughness: 0,
    }),
  )
  glass.position.z = 0.112
  group.add(glass)

  const pHalo = new THREE.Mesh(
    new THREE.TorusGeometry(2.65, 0.012, 8, 128),
    new THREE.MeshBasicMaterial({
      color: 0xff6b35,
      transparent: true,
      opacity: 0.28,
    }),
  )
  pHalo.rotation.x = Math.PI * 0.44
  pHalo.rotation.y = 0.22
  group.add(pHalo)

  let liveMin = 18
  let liveSec = 42
  let lastRenderedKey = ''
  let secAccumulator = 0

  const drawPhone = (m: PhoneMode) => {
    const x = phoneC.getContext('2d')
    if (!x) return
    const W = 500
    const H = 1076
    const F = '"Inter", system-ui, sans-serif'
    const D = '"Space Grotesk", sans-serif'
    const M = '"JetBrains Mono", monospace'

    x.clearRect(0, 0, W, H)
    x.save()
    rrect(x, 0, 0, W, H, 46)
    x.clip()

    const bg = x.createLinearGradient(0, 0, W, H)
    bg.addColorStop(0, '#092226')
    bg.addColorStop(1, '#04090c')
    x.fillStyle = bg
    x.fillRect(0, 0, W, H)

    x.fillStyle = '#f4f1ea'
    x.font = `600 22px ${F}`
    x.fillText('09:41', 46, 56)
    x.fillStyle = '#000'
    rrect(x, W / 2 - 64, 18, 128, 36, 18)
    x.fill()

    x.fillStyle = '#ff6b35'
    x.font = `500 19px ${M}`
    x.fillText(
      m === 'now'
        ? 'LIVE · NOW'
        : m === 'day'
          ? 'TODAY · 4 SESSIONS'
          : 'LLM JSON IMPORT',
      42,
      148,
    )

    if (m === 'now') {
      x.fillStyle = '#ffffff'
      x.font = `700 108px ${D}`
      x.fillText('CS272', 38, 278)
      x.fillStyle = '#cbd5e1'
      x.font = `500 30px ${F}`
      x.fillText('Artificial Intelligence', 42, 330)
      x.fillStyle = 'rgba(255,107,53,0.18)'
      rrect(x, 42, 372, 416, 86, 22)
      x.fill()
      x.fillStyle = '#ff8c5a'
      x.font = `500 18px ${M}`
      x.fillText('ENDS IN', 66, 408)
      x.fillStyle = '#ffffff'
      x.font = `600 32px ${M}`
      const mm = liveMin < 10 ? `0${liveMin}` : `${liveMin}`
      const ss = liveSec < 10 ? `0${liveSec}` : `${liveSec}`
      x.fillText(`00:${mm}:${ss}`, 66, 444)

      x.fillStyle = '#94a3b8'
      x.font = `500 18px ${M}`
      x.fillText('NEXT · 11:00 · IAEC-204', 42, 540)
      x.fillStyle = '#ffffff'
      x.font = `600 32px ${D}`
      x.fillText('CS250 Data Structures', 42, 592)
      x.fillStyle = 'rgba(255,255,255,0.12)'
      rrect(x, 42, 642, 416, 10, 5)
      x.fill()
      x.fillStyle = '#ff6b35'
      rrect(x, 42, 642, 270, 10, 5)
      x.fill()
    } else if (m === 'day') {
      const sessions: Array<[string, string, string]> = [
        ['08:30', 'CS220 Database Systems', 'CR-12'],
        ['10:00', 'CS272 Artificial Intelligence', 'CR-04'],
        ['11:30', 'CS250 Data Structures', 'IAEC-204'],
        ['14:00', 'Systems Lab Session', 'SEECS Lab 3'],
      ]
      sessions.forEach((row, idx) => {
        const y = 188 + idx * 140
        x.fillStyle =
          idx === 1 ? 'rgba(255,107,53,0.22)' : 'rgba(255,255,255,0.06)'
        rrect(x, 36, y, 428, 118, 22)
        x.fill()
        x.fillStyle = idx === 1 ? '#ff8c5a' : '#2dd4bf'
        x.font = `500 20px ${M}`
        x.fillText(`${row[0]} · ${row[2]}`, 60, y + 42)
        x.fillStyle = '#ffffff'
        x.font = `600 27px ${D}`
        x.fillText(row[1], 60, y + 86)
      })
    } else {
      x.fillStyle = '#ffffff'
      x.font = `700 54px ${D}`
      x.fillText('Paste any', 42, 250)
      x.fillText('timetable.', 42, 314)
      x.fillStyle = 'rgba(255,255,255,0.06)'
      rrect(x, 42, 365, 416, 210, 20)
      x.fill()
      x.fillStyle = '#2dd4bf'
      x.font = `500 21px ${M}`
      x.fillText('{ "course": "CS272",', 64, 416)
      x.fillText('  "room": "SEECS-04",', 64, 454)
      x.fillText('  "offline": true }', 64, 492)
      x.fillStyle = '#10b981'
      x.font = `600 32px ${D}`
      x.fillText('✓ Parsed locally', 42, 650)
    }

    x.fillStyle = 'rgba(255,255,255,0.07)'
    rrect(x, 36, 938, 428, 86, 26)
    x.fill()
    ;(['Now', 'Day', 'Import'] as const).forEach((lbl, idx) => {
      const on =
        (m === 'now' && idx === 0) ||
        (m === 'day' && idx === 1) ||
        (m === 'imp' && idx === 2)
      x.fillStyle = on ? '#ff6b35' : '#94a3b8'
      x.font = `600 22px ${D}`
      x.textAlign = 'center'
      x.fillText(lbl, 106 + idx * 144, 990)
      x.textAlign = 'left'
    })

    x.restore()
    phoneT.needsUpdate = true
  }

  drawPhone('imp')
  castShadows(group)
  addShadowPlane(group, -2.7)

  return {
    group,
    redraw(mode: PhoneMode) {
      drawPhone(mode)
      lastRenderedKey = `${mode}:${liveMin}:${liveSec}`
    },
    update(
      t: number,
      dt: number,
      mode: PhoneMode,
      active: boolean,
      reducedMotion: boolean,
    ) {
      secAccumulator += dt
      if (secAccumulator >= 1) {
        secAccumulator -= 1
        liveSec--
        if (liveSec < 0) {
          liveSec = 59
          liveMin = liveMin <= 0 ? 45 : liveMin - 1
        }
      }
      const key =
        mode === 'now' ? `${mode}:${liveMin}:${liveSec}` : mode
      if (key !== lastRenderedKey && (active || mode !== 'now')) {
        drawPhone(mode)
        lastRenderedKey = key
      }
      if (!reducedMotion) {
        pHalo.rotation.z = t * 0.25
      }
    },
  }
}
