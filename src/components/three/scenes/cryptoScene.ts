import * as THREE from 'three'

export function createCryptoScene() {
  const group = new THREE.Group()
  group.visible = false

  const outerWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.25, 1),
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      wireframe: true,
      transparent: true,
      opacity: 0.26,
    }),
  )
  group.add(outerWire)

  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0x10b981,
    emissive: 0xf97316,
    emissiveIntensity: 0.35,
    roughness: 0.18,
    metalness: 0.85,
    clearcoat: 1,
  })
  const innerCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.18, 0),
    coreMat,
  )
  group.add(innerCore)

  const hashBlocks: Array<{ mesh: THREE.Mesh; ang: number }> = []
  for (let hb = 0; hb < 6; hb++) {
    const ang = (hb / 6) * Math.PI * 2
    const blk = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.42, 0.42),
      new THREE.MeshStandardMaterial({
        color: 0xf4f6fb,
        emissive: 0xf97316,
        emissiveIntensity: 0.28,
        roughness: 0.3,
        metalness: 0.7,
      }),
    )
    blk.position.set(
      Math.cos(ang) * 2.95,
      Math.sin(ang * 2) * 0.55,
      Math.sin(ang) * 2.95,
    )
    group.add(blk)
    hashBlocks.push({ mesh: blk, ang })
  }

  const colBlue = new THREE.Color('#38bdf8')
  const colEmerald = new THREE.Color('#10b981')

  return {
    group,
    update(
      t: number,
      hoveredBuild: number,
      accentColor: THREE.Color,
      reducedMotion: boolean,
    ) {
      const targetColor =
        hoveredBuild === 1
          ? colBlue
          : hoveredBuild === 2
            ? colEmerald
            : accentColor
      coreMat.emissive.copy(targetColor)

      if (reducedMotion) return
      outerWire.rotation.x = t * 0.14
      innerCore.rotation.y = -t * 0.42
      const orbitSpeed = hoveredBuild >= 0 ? 0.65 : 0.28
      hashBlocks.forEach((hb, idx) => {
        const a = hb.ang + t * orbitSpeed
        hb.mesh.position.set(
          Math.cos(a) * 2.95,
          Math.sin(a * 2 + idx) * 0.6,
          Math.sin(a) * 2.95,
        )
        hb.mesh.rotation.x = t * 0.5 + idx
        hb.mesh.rotation.y = t * 0.6
      })
    },
  }
}
