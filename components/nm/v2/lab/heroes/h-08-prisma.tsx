"use client";

import { Mesh, Program, Renderer, Triangle } from "ogl";
import { SurfaceHost, type Surface, type SurfaceContext } from "@/components/nm/v2/lab/heroes/surface-host";

const VERTEX = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uA;
uniform vec2 uB;
uniform vec2 uC;
uniform vec2 uEntry;
uniform vec2 uExit;
uniform float uFanDir;
uniform vec3 uBands[6];
uniform vec3 uSilver;
out vec4 fragColor;

float segment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

float edge(vec2 p, vec2 a, vec2 b, vec2 inside) {
  vec2 e = b - a;
  vec2 n = normalize(vec2(e.y, -e.x));
  if (dot(inside - a, n) > 0.0) n = -n;
  return dot(p - a, n);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(gl_FragCoord.x / uRes.x * aspect, gl_FragCoord.y / uRes.y);
  vec3 col = vec3(0.0);
  float alpha = 0.0;

  vec2 triCenter = (uA + uB + uC) / 3.0;
  float d = max(max(edge(p, uA, uB, triCenter), edge(p, uB, uC, triCenter)), edge(p, uC, uA, triCenter));

  float beamIn = exp(-pow(segment(p, vec2(0.0, uEntry.y), uEntry) / 0.009, 2.0));
  beamIn *= smoothstep(0.0, 0.35, p.x) * step(p.x, uEntry.x + 0.002);
  float haloIn = exp(-pow(segment(p, vec2(0.0, uEntry.y), uEntry) / 0.045, 2.0)) * 0.3;
  float beamMid = exp(-pow(segment(p, uEntry, uExit) / 0.008, 2.0)) * 0.95;

  vec2 v = p - uExit;
  float r = length(v);
  float theta = atan(v.y, v.x);
  float spread = 0.52;
  float u = (uFanDir + spread * 0.5 - theta) / spread;
  float fanMask = smoothstep(-0.03, 0.03, u) * smoothstep(1.03, 0.97, u) * step(0.0, v.x);
  float fu = clamp(u, 0.0, 0.9999) * 6.0;
  int k = int(floor(fu));
  float f = fract(fu);
  vec3 band = uBands[k];
  vec3 prev = uBands[max(k - 1, 0)];
  vec3 next = uBands[min(k + 1, 5)];
  band = mix(band, prev, (1.0 - smoothstep(0.0, 0.22, f)) * 0.5);
  band = mix(band, next, smoothstep(0.78, 1.0, f) * 0.5);
  float falloff = exp(-r * 0.5) * smoothstep(0.0, 0.03, r);
  float fan = fanMask * falloff;

  float inside = smoothstep(0.004, -0.004, d);
  float outline = smoothstep(0.0045, 0.0, abs(d));

  col += uSilver * (beamIn + haloIn * smoothstep(0.0, 0.35, p.x) * step(p.x, uEntry.x));
  col += uSilver * beamMid * inside;
  col += band * fan * 1.35;
  col += uSilver * 0.12 * inside;
  col += uSilver * outline * 0.9;
  alpha = clamp(max(max(beamIn, haloIn), max(beamMid * inside, max(fan, max(inside * 0.16, outline * 0.9)))), 0.0, 1.0);
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.035 * alpha;
  fragColor = vec4(col * alpha, alpha);
}`;

function createPrismSurface({ host, colors }: SurfaceContext): Surface {
  const renderer = new Renderer({ alpha: true, antialias: false, dpr: 1 });
  const gl = renderer.gl;
  gl.clearColor(0, 0, 0, 0);
  const canvas = gl.canvas as HTMLCanvasElement;
  canvas.className = "xp-canvas";
  host.appendChild(canvas);

  const geometry = new Triangle(gl);
  const program = new Program(gl, {
    vertex: VERTEX,
    fragment: FRAGMENT,
    transparent: true,
    uniforms: {
      uRes: { value: [1, 1] },
      uTime: { value: 0 },
      uA: { value: [0, 0] },
      uB: { value: [0, 0] },
      uC: { value: [0, 0] },
      uEntry: { value: [0, 0] },
      uExit: { value: [0, 0] },
      uFanDir: { value: -0.18 },
      uBands: { value: colors.bandsRgb.flat() },
      uSilver: { value: colors.silverRgb },
    },
  });
  const mesh = new Mesh(gl, { geometry, program });

  let width = 1;
  let height = 1;
  let centerY = 0.5;
  let targetY = 0.5;

  const render = (time: number) => {
    const aspect = width / height;
    const phi = (Math.sin(time * 0.6) * 2 * Math.PI) / 180;
    const radius = 0.27;
    const cx = 0.6 * aspect;
    const vertices = [0, 1, 2].map((k) => {
      const angle = phi + Math.PI / 2 + (k * 2 * Math.PI) / 3;
      return [cx + radius * Math.cos(angle), centerY + radius * Math.sin(angle)];
    });
    const [a, b, c] = vertices;
    const entry = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const exit = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
    const u = program.uniforms;
    u.uRes.value = [gl.canvas.width, gl.canvas.height];
    u.uTime.value = time;
    u.uA.value = a;
    u.uB.value = b;
    u.uC.value = c;
    u.uEntry.value = entry;
    u.uExit.value = exit;
    u.uFanDir.value = -0.16 - phi * 0.6;
    renderer.render({ scene: mesh });
  };

  return {
    resize(w, h, dpr) {
      width = w;
      height = h;
      renderer.dpr = dpr;
      renderer.setSize(w, h);
    },
    frame(time, dt) {
      centerY += (targetY - centerY) * Math.min(dt * 4, 1);
      render(time);
    },
    still() {
      centerY = targetY;
      render(0);
    },
    pointer(_x, y, inside) {
      targetY = inside ? Math.min(0.72, Math.max(0.28, 1 - y / height)) : 0.5;
    },
    dispose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    },
  };
}

export function H08Prisma() {
  return <SurfaceHost create={createPrismSurface} />;
}
