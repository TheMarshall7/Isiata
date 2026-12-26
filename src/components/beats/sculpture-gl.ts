import type { Beat, BeatForm, BeatMetal } from '@/lib/beats/beats'

/** Each beat is a piece of liquid metal. This draws it: a small ray marcher in one fragment shader. */

const FORM_ID: Record<BeatForm, number> = { orb: 0, ring: 1, gem: 2, twist: 3, knot: 4 }

type Rgb = [number, number, number]
export const METALS: Record<BeatMetal, { tint: Rgb; css: string }> = {
  gold: { tint: [1.0, 0.7, 0.33], css: '232, 184, 112' },
  rose: { tint: [1.0, 0.58, 0.42], css: '232, 160, 130' },
  platinum: { tint: [0.93, 0.87, 0.78], css: '226, 215, 198' },
  bronze: { tint: [0.86, 0.45, 0.19], css: '208, 134, 74' },
  onyx: { tint: [0.17, 0.14, 0.12], css: '216, 170, 103' },
}

const VERTEX = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`

const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uBass, uHigh, uMorph, uSeedA, uSeedB;
uniform int uFormA, uFormB;
uniform vec3 uTintA, uTintB;
uniform vec2 uTilt;

mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float form(vec3 p, int id){
  if (id == 0) return length(p) - .98;
  if (id == 1) return length(vec2(length(p.xy) - .82, p.z)) - .31;
  if (id == 2) {
    vec3 q = abs(p);
    return max((q.x + q.y + q.z - 1.2) * .577, max(max(q.x, q.y), q.z) - .94) - .07;
  }
  if (id == 3) {
    p.xz *= rot(p.y * 1.9);
    vec3 q = abs(p) - vec3(.42, .98, .42);
    return (length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - .1) * .66;
  }
  float a = atan(p.y, p.x);
  vec2 q = vec2(length(p.xy) - .76, p.z);
  q *= rot(a * 1.5);
  q.x = abs(q.x) - .27;
  return (length(q) - .175) * .7;
}

float map(vec3 p){
  float d = uMorph <= 0. ? form(p, uFormA)
          : uMorph >= 1. ? form(p, uFormB)
          : mix(form(p, uFormA), form(p, uFormB), uMorph);
  float seed = mix(uSeedA, uSeedB, uMorph);
  float t = uTime * .55;
  // Extra liquid while one shape becomes the next.
  float melt = .075 + .13 * uBass + .16 * uMorph * (1. - uMorph) * 4.;
  vec3 w = p + .35 * sin(p.yzx * 2.1 + t + seed);
  d += melt * sin(2.6 * w.x + t + seed) * sin(2.9 * w.y - t * .8) * sin(2.4 * w.z + t * 1.1);
  d += uHigh * .012 * sin(13. * p.x + uTime * 4.) * sin(12. * p.y) * sin(13. * p.z - uTime * 3.);
  return d * .82;
}

/** A dark studio: one soft overhead, two tall strips and a warm floor. */
float studio(vec3 d){
  d = normalize(d + .16 * sin(d.yzx * 5. + uTime * .25));
  float l = .012 + .07 * smoothstep(-.9, .9, d.y);
  l += 2.1 * smoothstep(.74, .97, dot(d, normalize(vec3(-.35, .85, .45))));
  l += 1.35 * smoothstep(.17, .03, abs(d.x + .66 + .12 * d.y)) * smoothstep(-.75, -.1, d.y);
  l += .95 * smoothstep(.1, .01, abs(d.x - .74 + .1 * d.y)) * smoothstep(-.6, .3, d.y);
  l += .42 * smoothstep(.7, 1., dot(d, normalize(vec3(.35, -.9, .25))));
  l += .22 * smoothstep(.0, 1., -d.z);
  return l;
}

void main(){
  vec2 uv = (gl_FragCoord.xy * 2. - uRes) / uRes.y;
  float px = 3.2 / uRes.y;
  vec3 ro = vec3(0., 0., 5.2);
  vec3 rd = normalize(vec3(uv * 1.72, -5.2));

  mat2 ry = rot(uTime * .22 + uTilt.x), rx = rot(.42 + .12 * sin(uTime * .3) + uTilt.y);
  vec3 tint = mix(uTintA, uTintB, uMorph);

  float b = dot(ro, rd), disc = b * b - (dot(ro, ro) - 2.4);
  float near = 9., tNear = 0., t = -b - sqrt(max(disc, 0.));
  float end = -b + sqrt(max(disc, 0.));
  if (disc > 0.) {
    for (int i = 0; i < 72; i++) {
      vec3 p = ro + rd * t;
      p.yz *= rx; p.xz *= ry;
      float d = map(p);
      if (d < near) { near = d; tNear = t; }
      if (d < .0015 || t > end) break;
      t += d;
    }
  }

  float cover = 1. - smoothstep(.0015, px, near);
  vec3 col = vec3(0.);
  if (cover > 0.) {
    vec3 p = ro + rd * tNear;
    p.yz *= rx; p.xz *= ry;
    vec2 e = vec2(.002, -.002);
    vec3 n = normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
    float ao = clamp(map(p + n * .16) / .13, 0., 1.) * .55 + clamp(map(p + n * .42) / .34, 0., 1.) * .45;
    // Back to camera space, so the lights hold still while the metal turns.
    vec3 nc = n;
    nc.xz = ry * nc.xz;
    nc.yz = rx * nc.yz;
    vec3 r = reflect(rd, nc);
    float fres = pow(1. - max(dot(nc, -rd), 0.), 5.);
    vec3 f0 = pow(tint, vec3(1.45));
    vec3 spec = mix(f0, vec3(1., .86, .66), fres);
    float light = studio(r);
    col = spec * light * mix(.25, 1., ao);
    col += tint * tint * .07 * ao;
    col += vec3(1., .66, .3) * fres * .3;
    col *= 1. + .35 * uBass;
    // Bright spots bleach toward white, the rest stays rich.
    col += vec3(.35, .3, .2) * pow(light * .42, 3.) * f0.r;
    col = 1. - exp(-col * 1.5);
    col = pow(col, vec3(.62));
  }
  vec3 halo = mix(tint, vec3(1., .66, .3), .35) * exp(-max(near, 0.) * 4.5) * (.05 + .3 * uBass) * (1. - cover);
  halo *= smoothstep(1., .6, length(uv));
  gl_FragColor = vec4(col * cover + halo, clamp(cover + max(halo.r, max(halo.g, halo.b)), 0., 1.));
}
`

const seedOf = (beat: Beat) => (beat.slug.split('').reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) / 997) * 20

export const shapeOf = (beat: Beat) => ({ form: beat.form, metal: beat.metal, seed: seedOf(beat) })
type Shape = ReturnType<typeof shapeOf>

export type SculptureFrame = {
  time: number
  bass: number
  high: number
  morph: number
  from: Shape
  to: Shape
  tilt: [number, number]
}

/** Returns a draw function, or null when the browser has no WebGL. */
export function createSculpture(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return null

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    return shader
  }
  const program = gl.createProgram()!
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX))
  const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT)
  gl.attachShader(program, fragment)
  gl.bindAttribLocation(program, 0, 'a')
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('[Beats] Shader failed', gl.getShaderInfoLog(fragment))
    return null
  }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const u = (name: string) => gl.getUniformLocation(program, name)
  const at = {
    res: u('uRes'), time: u('uTime'), bass: u('uBass'), high: u('uHigh'), morph: u('uMorph'),
    seedA: u('uSeedA'), seedB: u('uSeedB'), formA: u('uFormA'), formB: u('uFormB'),
    tintA: u('uTintA'), tintB: u('uTintB'), tilt: u('uTilt'),
  }

  return (f: SculptureFrame) => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(at.res, canvas.width, canvas.height)
    gl.uniform1f(at.time, f.time)
    gl.uniform1f(at.bass, f.bass)
    gl.uniform1f(at.high, f.high)
    gl.uniform1f(at.morph, f.morph)
    gl.uniform1f(at.seedA, f.from.seed)
    gl.uniform1f(at.seedB, f.to.seed)
    gl.uniform1i(at.formA, FORM_ID[f.from.form])
    gl.uniform1i(at.formB, FORM_ID[f.to.form])
    gl.uniform3fv(at.tintA, METALS[f.from.metal].tint)
    gl.uniform3fv(at.tintB, METALS[f.to.metal].tint)
    gl.uniform2f(at.tilt, f.tilt[0], f.tilt[1])
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
