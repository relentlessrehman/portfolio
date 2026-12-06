import * as THREE from 'three'

export interface PlanetSceneOptions {
  planet: number
  shell: number
  asteroids: number
  ringDust: number
}

const BAYER_GLSL = /* glsl */ `
float bayer2(vec2 a) {
  vec2 u = floor(mod(a, 2.0));
  return fract(0.5 * u.x + 0.75 * u.y);
}
float bayer4(vec2 p) {
  return bayer2(p) + 0.25 * bayer2(floor(p * 0.5));
}
`

const PLANET_VS = /* glsl */ `
varying vec3 vP;
varying vec3 vW;
varying vec3 vN;
void main() {
  vP = normalize(position);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`

const PLANET_FS = /* glsl */ `
uniform vec3 sun;
uniform float t;
varying vec3 vP;
varying vec3 vW;
varying vec3 vN;

${BAYER_GLSL}

float h(vec3 p) {
  return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
}

float n(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(
      mix(h(i), h(i + vec3(1.0, 0.0, 0.0)), f.x),
      mix(h(i + vec3(0.0, 1.0, 0.0)), h(i + vec3(1.0, 1.0, 0.0)), f.x),
      f.y
    ),
    mix(
      mix(h(i + vec3(0.0, 0.0, 1.0)), h(i + vec3(1.0, 0.0, 1.0)), f.x),
      mix(h(i + vec3(0.0, 1.0, 1.0)), h(i + vec3(1.0, 1.0, 1.0)), f.x),
      f.y
    ),
    f.z
  );
}

float fbm(vec3 p) {
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 5; i++) {
    s += a * n(p);
    p *= 2.07;
    a *= 0.5;
  }
  return s;
}

float terrainHeight(vec3 p) {
  float base = fbm(p * 3.1 + vec3(2.4, -1.1, 0.7));
  float ridge = 1.0 - abs(fbm(p * 6.8 + vec3(-3.2, 4.1, 1.9)) * 2.0 - 1.0);
  float craters = smoothstep(0.58, 0.28, n(p * 11.5)) * 0.35;
  return base * 0.65 + ridge * 0.35 - craters;
}

void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vW);
  vec3 L = normalize(sun);

  float e = 0.018;
  float h0 = terrainHeight(vP);
  float hx = terrainHeight(normalize(vP + vec3(e, 0.0, 0.0)));
  float hy = terrainHeight(normalize(vP + vec3(0.0, e, 0.0)));
  float hz = terrainHeight(normalize(vP + vec3(0.0, 0.0, e)));
  vec3 grad = (vec3(hx, hy, hz) - h0) / e;
  vec3 bumpN = normalize(N - grad * 0.22);

  float ndl = dot(bumpN, L);
  float smoothTerm = dot(N, L);
  float wrap = clamp(ndl * 0.92 + 0.08, 0.0, 1.0);
  float terminatorShadow = smoothstep(-0.14, 0.22, smoothTerm);
  float albedo = mix(0.68, 1.0, h0);
  float lum = pow(wrap, 0.82) * terminatorShadow * albedo;

  // Ordered 4x4 Bayer dithering for crisp architectural print contrast
  float dither = bayer4(gl_FragCoord.xy * 0.5) - 0.5;
  float levels = 5.0;
  float qLum = clamp(floor((lum + dither / levels) * levels + 0.5) / levels, 0.0, 1.0);

  vec3 darkBase = vec3(0.02, 0.028, 0.055);
  vec3 midSlate = vec3(0.32, 0.37, 0.46);
  vec3 brightSilver = vec3(0.955, 0.965, 0.985);

  vec3 col = qLum < 0.45
    ? mix(darkBase, midSlate, qLum / 0.45)
    : mix(midSlate, brightSilver, (qLum - 0.45) / 0.55);

  // Restrained Orbital Void cyan rim accent along the lit limb
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.6);
  float rimMask = smoothstep(-0.08, 0.52, smoothTerm);
  col += vec3(0.22, 0.74, 0.97) * fresnel * rimMask * 0.42;

  // Subtle ambient rim on the night side so the silhouette separates cleanly from void
  col += vec3(0.08, 0.14, 0.26) * pow(1.0 - max(dot(N, V), 0.0), 5.0) * (1.0 - rimMask);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`

const ASTEROID_VS = /* glsl */ `
varying vec3 vW;
varying vec3 vN;
void main() {
#ifdef USE_INSTANCING
  vec4 wPos = modelMatrix * instanceMatrix * vec4(position, 1.0);
  mat3 im = mat3(instanceMatrix);
  vec3 nLocal = normal / vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2]));
  vN = normalize(mat3(modelMatrix) * (im * nLocal));
#else
  vec4 wPos = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
#endif
  vW = wPos.xyz;
  gl_Position = projectionMatrix * viewMatrix * wPos;
}
`

const ASTEROID_FS = /* glsl */ `
uniform vec3 sun;
uniform vec3 planetCenter;
uniform float planetRadius;
varying vec3 vW;
varying vec3 vN;

${BAYER_GLSL}

void main() {
  vec3 N = normalize(vN);
  vec3 L = normalize(sun);
  vec3 V = normalize(cameraPosition - vW);

  float ndl = max(dot(N, L), 0.0);

  // Analytic planet eclipse shadow cast across rear section of debris belt
  vec3 toCenter = planetCenter - vW;
  float proj = dot(toCenter, L);
  float eclipse = 1.0;
  if (proj > 0.0) {
    float dist2 = max(0.0, dot(toCenter, toCenter) - proj * proj);
    eclipse = smoothstep(planetRadius * 0.92, planetRadius * 1.08, sqrt(dist2));
  }

  float lum = (0.04 + ndl * 0.96) * mix(0.08, 1.0, eclipse);
  float dither = bayer4(gl_FragCoord.xy * 0.5) - 0.5;
  float qLum = clamp(floor((lum + dither * 0.22) * 4.0 + 0.5) / 4.0, 0.0, 1.0);

  vec3 rockDark = vec3(0.035, 0.045, 0.08);
  vec3 rockLight = vec3(0.95, 0.965, 0.99);
  vec3 col = mix(rockDark, rockLight, qLum);

  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * eclipse;
  col += vec3(0.22, 0.74, 0.97) * rim * 0.18;

  gl_FragColor = vec4(col, 1.0);
}
`

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function createPlanetScene(
  opts: PlanetSceneOptions = {
    planet: 64,
    shell: 48,
    asteroids: 860,
    ringDust: 1300,
  },
) {
  const group = new THREE.Group()
  group.visible = false

  const sunDir = new THREE.Vector3(-0.76, 0.54, 0.64).normalize()
  const planetRadius = 1.92
  const planetWorldPos = new THREE.Vector3()
  const groupWorldScale = new THREE.Vector3(1, 1, 1)

  const planetMat = new THREE.ShaderMaterial({
    uniforms: {
      sun: { value: sunDir.clone() },
      t: { value: 0 },
    },
    vertexShader: PLANET_VS,
    fragmentShader: PLANET_FS,
  })
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(planetRadius, opts.planet, opts.planet),
    planetMat,
  )
  group.add(planet)

  // Subtle limb glow behind planet silhouette
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(planetRadius * 1.09, opts.shell, opts.shell),
    new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader:
        'varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:
        'varying vec3 vN;void main(){float i=pow(max(0.62-dot(vN,vec3(0.0,0.0,1.0)),0.0),4.2);gl_FragColor=vec4(0.32,0.74,0.98,1.0)*i*0.42;}',
    }),
  )
  group.add(halo)

  // Diagonal ring pivot matching reference asteroid belt inclination
  const ringPivot = new THREE.Group()
  ringPivot.rotation.set(0.46, 0.14, 0.52)
  group.add(ringPivot)

  const rand = mulberry32(20261205)

  // Single-draw-call rocky asteroid debris belt
  const asteroidGeo = new THREE.DodecahedronGeometry(1, 0)
  const asteroidMat = new THREE.ShaderMaterial({
    uniforms: {
      sun: { value: sunDir.clone() },
      planetCenter: { value: new THREE.Vector3(0, 0, 0) },
      planetRadius: { value: planetRadius },
    },
    vertexShader: ASTEROID_VS,
    fragmentShader: ASTEROID_FS,
  })

  const asteroidBelt = new THREE.InstancedMesh(
    asteroidGeo,
    asteroidMat,
    opts.asteroids,
  )
  const dummy = new THREE.Object3D()

  for (let i = 0; i < opts.asteroids; i++) {
    // Concentrate main belt cleanly around r = 2.65..4.35 with dense core band
    const bandBias = (rand() + rand()) * 0.5
    const radius = 2.58 + bandBias * 1.82
    const theta = rand() * Math.PI * 2
    const radialNorm = Math.abs((radius - 3.45) / 0.95)
    const verticalSpread = (rand() - 0.5) * (0.42 - radialNorm * 0.12)

    dummy.position.set(
      Math.cos(theta) * radius,
      verticalSpread,
      Math.sin(theta) * radius,
    )
    dummy.rotation.set(
      rand() * Math.PI * 2,
      rand() * Math.PI * 2,
      rand() * Math.PI * 2,
    )

    // Power-law asteroid sizing: lots of jagged pebbles + dramatic boulders
    const baseSize = 0.026 + Math.pow(rand(), 3.2) * 0.148
    dummy.scale.set(
      baseSize * (0.68 + rand() * 0.64),
      baseSize * (0.58 + rand() * 0.62),
      baseSize * (0.68 + rand() * 0.68),
    )
    dummy.updateMatrix()
    asteroidBelt.setMatrixAt(i, dummy.matrix)
  }
  asteroidBelt.instanceMatrix.needsUpdate = true
  ringPivot.add(asteroidBelt)

  // Crisp micro-dust ring spray around debris belt
  const dustPos = new Float32Array(opts.ringDust * 3)
  for (let i = 0; i < opts.ringDust; i++) {
    const bandBias = (rand() + rand()) * 0.5
    const r = 2.38 + bandBias * 2.32
    const a = rand() * Math.PI * 2
    const y = (rand() - 0.5) * 0.58
    dustPos[i * 3] = Math.cos(a) * r
    dustPos[i * 3 + 1] = y
    dustPos[i * 3 + 2] = Math.sin(a) * r
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
  const dustMat = new THREE.PointsMaterial({
    color: 0xe2e8f0,
    size: 0.044,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  })
  const ringDust = new THREE.Points(dustGeo, dustMat)
  ringPivot.add(ringDust)

  const syncUniforms = () => {
    planet.getWorldPosition(planetWorldPos)
    group.getWorldScale(groupWorldScale)
    asteroidMat.uniforms.planetCenter.value.copy(planetWorldPos)
    asteroidMat.uniforms.planetRadius.value =
      planetRadius * Math.max(0.001, groupWorldScale.x)
  }

  return {
    group,
    update(t: number, reducedMotion: boolean) {
      syncUniforms()
      if (reducedMotion) return
      planetMat.uniforms.t.value = t
      planet.rotation.y = t * 0.036
      asteroidBelt.rotation.y = t * 0.052
      ringDust.rotation.y = t * 0.038
    },
  }
}
