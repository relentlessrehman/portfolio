/**
 * Minimal, GPU-optimized WebGL2 sphere renderer (no dependencies).
 * One full-quad draw per frame with early limb discard, polynomial shading
 * approximations, and a capped backing store for smooth laptop/integrated GPU fps.
 */
const VERT = `#version 300 es
in vec2 a; out vec2 vUv;
void main(){ vUv = a*.5+.5; gl_Position = vec4(a,0.,1.); }`

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uTex;
uniform mat3 uM;          // view -> planet
uniform vec3 uL;
const float K = 1.142857; // canvas / sphere diameter
const float PI = 3.14159265;

float ss(float a,float b,float x){ float t=clamp((x-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }

void main(){
  vec2 p = (vUv*2.-1.)*K;
  float r2 = dot(p, p);
  // Early exit well outside the atmospheric glow radius (~35% of quad pixels skipped)
  if (r2 > 1.4884) {
    o = vec4(0.);
    return;
  }
  float r = sqrt(r2);
  float aa = fwidth(r);
  vec3 Lv = normalize(uL);
  vec2 dir = p/max(r,1e-4);
  float ang = dot(dir, normalize(Lv.xy));
  float litLimb = ss(-.55,.85,ang);
  float warmMix = ss(.62,.97,ang);
  vec3 blue = vec3(.42,.62,1.), orange = vec3(1.,.56,.24), white = vec3(1.,.93,.82);
  vec3 atm = mix(blue, orange, warmMix);

  vec3 col = vec3(0.); float cov = clamp((1.-r)/max(aa,1e-4)+.5,0.,1.);
  vec3 glowRGB = vec3(0.); float glow = 0.;
  if (r < 1.+aa) {
    float z = sqrt(max(1.-r2,0.));
    vec3 n = vec3(p, z);
    vec3 q = uM * n;                                  // planet-frame normal
    float lon = atan(q.x, q.z), lat = asin(clamp(q.y,-1.,1.));
    float u = lon/(2.*PI)+.5, v = .5 - lat/PI;
    float u2 = fract(u+.5)-.5;                         // seam-free gradients
    vec2 g1 = vec2(dFdx(u),dFdy(u)), g2 = vec2(dFdx(u2),dFdy(u2));
    vec2 gx = dot(g1,g1) < dot(g2,g2) ? vec2(dFdx(u),dFdx(v)) : vec2(dFdx(u2),dFdx(v));
    vec2 gy = dot(g1,g1) < dot(g2,g2) ? vec2(dFdy(u),dFdy(v)) : vec2(dFdy(u2),dFdy(v));
    vec3 t = textureGrad(uTex, vec2(u,v), gx, gy).rgb;
    vec2 s = (t.rg*2.-1.)*2.;
    vec3 E = vec3(cos(lon),0.,-sin(lon));
    vec3 N = vec3(-sin(lat)*sin(lon), cos(lat), -sin(lat)*cos(lon));
    float damp = sqrt(max(z,.18));
    vec3 qp = normalize(q + (s.x*E + s.y*N)*damp);
    vec3 np = transpose(uM) * qp;                      // back to view frame
    float ndlGeo = dot(n, Lv);
    float ndl = dot(np, Lv);
    float alb = t.b*.5;
    float wrap = ss(-.10,.22,ndlGeo);
    float lam = clamp(ndl,0.,1.)*wrap;
    float sky = .020 + .030*clamp(-ndlGeo*.5+.5,0.,1.)*sqrt(z);
    float s1 = clamp(ndlGeo,0.,1.);
    float sunp = s1*s1*s1;
    vec3 sun = vec3(.92,.90,.88)*2.15, cool = vec3(.40,.55,.92);
    vec3 c = alb*(sun*lam + cool*sky) * (1.+.25*sunp*vec3(1.,.7,.3));
    vec3 hv = normalize(vec3(Lv.xy, Lv.z+1.));
    float hdot = clamp(dot(np,hv),0.,1.);
    if (hdot > 0.72) {
      float h2 = hdot*hdot;
      float h4 = h2*h2;
      float h8 = h4*h4;
      c += h8*h8*h8*h4*.10*wrap*vec3(1.,.85,.7);
    }
    float rimIn = clamp(1.-z,0.,1.);
    float rIn2 = rimIn*rimIn;
    float inner = (rIn2*rIn2*rimIn*1.15 + rIn2*.035)*litLimb;
    float limbD = (r-.995)/.0065;
    float limb = exp(-limbD*limbD)*(.25+1.5*litLimb*sqrt(max(litLimb,0.)));
    col = c + inner*atm*.95 + limb*(atm*.55+white*.55);
  }
  if (r >= 1.) {
    float o2 = r-1.;
    glow = (exp(-o2/.011)*.55 + exp(-o2/.05)*.14 + exp(-o2/.16)*.025)*(.10+litLimb*litLimb);
    glowRGB = glow*(atm*.8+white*.2);
  }
  vec3 rgb = col*cov + glowRGB*(1.-cov);
  float a = clamp(cov + (1.-cov)*clamp(glow*1.9,0.,1.),0.,1.);
  float lum = max(rgb.r,max(rgb.g,rgb.b));
  rgb = min(rgb/(1.+.38*lum)*1.18, vec3(1.));
  o = vec4(rgb, a);
}`

export interface PlanetGL {
  render: (yaw: number, tilt: number) => void
  resize: (cssW: number, cssH: number, dpr: number) => void
  dispose: () => void
}

export async function createPlanetGL(
  canvas: HTMLCanvasElement,
  textureUrl: string,
  onLost: () => void,
): Promise<PlanetGL | null> {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    preserveDrawingBuffer: false,
  })
  if (!gl) return null

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
    return s
  }
  let prog: WebGLProgram
  try {
    prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link')
  } catch {
    return null
  }

  // Data texture: must NOT be colour-managed or premultiplied.
  const blob = await (await fetch(textureUrl)).blob()
  const bmp = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bmp)
  bmp.close()
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'a')
  gl.useProgram(prog)
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  gl.uniform1i(gl.getUniformLocation(prog, 'uTex'), 0)
  gl.uniform3f(gl.getUniformLocation(prog, 'uL'), 0.8, 0.52, -0.3)
  const uM = gl.getUniformLocation(prog, 'uM')
  gl.clearColor(0, 0, 0, 0)

  const lost = (e: Event) => {
    e.preventDefault()
    onLost()
  }
  canvas.addEventListener('webglcontextlost', lost)

  return {
    resize(cssW, cssH, dpr) {
      // Cap backing store to 680px at max 1.15x DPR (~62% fewer shader pixels than 1100px)
      const scale = Math.min(dpr, 1.15)
      const w = Math.max(2, Math.min(680, Math.round(cssW * scale)))
      const h = Math.max(2, Math.min(680, Math.round(cssH * scale)))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
    },
    render(yaw, tilt) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt)
      // M = Ry(yaw) * Rx(tilt), column-major
      const m = [cy, 0, -sy, sy * st, ct, cy * st, sy * ct, -st, cy * ct]
      gl.uniformMatrix3fv(uM, false, m)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', lost)
      gl.deleteTexture(tex)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
