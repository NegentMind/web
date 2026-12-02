"use client";

import { SurfaceHost, type Surface, type SurfaceContext } from "@/components/nm/v2/lab/heroes/surface-host";

const TRAIL_VERTEX = `
attribute float aPhase;
attribute float aSpeed;
uniform float uTime;
uniform float uDpr;
uniform vec2 uPointer;
uniform vec3 uStops[6];
varying vec3 vColor;
varying float vFade;

vec3 palette(float t) {
  float x = clamp(t, 0.0, 1.0) * 5.0;
  vec3 c = uStops[0];
  for (int i = 1; i < 6; i++) {
    c = mix(c, uStops[i], clamp(x - float(i - 1), 0.0, 1.0));
  }
  return c;
}

void main() {
  float x = mod(position.x + 1.0 + uTime * aSpeed, 2.0) - 1.0;
  float wave = sin(x * 3.6 - uTime * 0.18 + aPhase) * 0.075 + sin(x * 8.0 + uTime * 0.1 + aPhase * 2.0) * 0.028;
  float bend = exp(-pow((x - uPointer.x) * 2.6, 2.0)) * uPointer.y * 0.12;
  float y = position.y + wave + bend;
  gl_Position = vec4(x, y, 0.95, 1.0);
  gl_PointSize = (4.5 + 8.5 * fract(aPhase * 3.17)) * uDpr;
  float flow = fract(x * 0.42 + y * 0.22 - uTime * 0.018 + aPhase * 0.05);
  vColor = palette(flow);
  float edgeX = 1.0 - smoothstep(0.62, 1.0, abs(x));
  float edgeY = exp(-pow(y * 3.4, 2.0));
  vFade = edgeX * edgeY * (0.45 + 0.55 * fract(aPhase * 2.71));
}`;

const TRAIL_FRAGMENT = `
varying vec3 vColor;
varying float vFade;
void main() {
  float r = length(gl_PointCoord - vec2(0.5)) * 2.0;
  float glow = pow(max(0.0, 1.0 - r), 1.7);
  gl_FragColor = vec4(vColor, glow * vFade * 0.34);
}`;

async function createTesseractSurface({ host, colors }: SurfaceContext): Promise<Surface> {
  const THREE = await import("three");
  const [{ LineSegments2 }, { LineSegmentsGeometry }, { LineMaterial }] = await Promise.all([
    import("three/examples/jsm/lines/LineSegments2.js"),
    import("three/examples/jsm/lines/LineSegmentsGeometry.js"),
    import("three/examples/jsm/lines/LineMaterial.js"),
  ]);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = "xp-canvas";
  host.appendChild(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
  camera.position.z = 11;
  const root = new THREE.Group();
  scene.add(root);

  const vertices = Array.from({ length: 16 }, (_, i) =>
    Array.from({ length: 4 }, (_, bit) => (i & (1 << bit)) ? 1 : -1),
  );
  const edges: [number, number][] = [];
  for (let i = 0; i < 16; i += 1) {
    for (let bit = 0; bit < 4; bit += 1) {
      const j = i ^ (1 << bit);
      if (j > i) edges.push([i, j]);
    }
  }
  const projected = vertices.map(() => [0, 0, 0, 0]);
  const linePositions = new Float32Array(edges.length * 6);
  const lineColors = new Float32Array(edges.length * 6);
  const lineGeometry = new LineSegmentsGeometry();
  lineGeometry.setPositions(linePositions);
  lineGeometry.setColors(lineColors);
  const lineMaterial = new LineMaterial({ color: 0xffffff, linewidth: 1.6, vertexColors: true });
  const lines = new LineSegments2(lineGeometry, lineMaterial);
  lines.frustumCulled = false;
  root.add(lines);

  const pointGeometry = new THREE.BufferGeometry();
  const pointPositions = new Float32Array(16 * 3);
  const pointColors = new Float32Array(16 * 3);
  pointGeometry.setAttribute("position", new THREE.BufferAttribute(pointPositions, 3));
  pointGeometry.setAttribute("color", new THREE.BufferAttribute(pointColors, 3));
  const pointMaterial = new THREE.PointsMaterial({ size: 2.5, sizeAttenuation: false, vertexColors: true });
  const points = new THREE.Points(pointGeometry, pointMaterial);
  points.frustumCulled = false;
  root.add(points);

  const count = 9000;
  const trailPositions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);
  let seed = 1937;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < count; i += 1) {
    const t = random();
    const spread = (random() + random() + random() - 1.5) * 0.24;
    trailPositions.set([t * 2 - 1, spread, 0], i * 3);
    phases[i] = random() * 20;
    speeds[i] = 0.014 + random() * 0.026;
  }
  const trailGeometry = new THREE.BufferGeometry();
  trailGeometry.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
  trailGeometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  trailGeometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
  const stops = colors.bands.map((band) => {
    const color = new THREE.Color(band);
    return new THREE.Vector3(color.r, color.g, color.b);
  });
  const trailMaterial = new THREE.ShaderMaterial({
    vertexShader: TRAIL_VERTEX, fragmentShader: TRAIL_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uDpr: { value: 1 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uStops: { value: stops },
    },
    transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false,
  });
  const trail = new THREE.Points(trailGeometry, trailMaterial);
  trail.frustumCulled = false;
  trail.renderOrder = -1;
  scene.add(trail);

  const silver = new THREE.Color(colors.silver);
  const carbon = new THREE.Color(colors.carbon);
  const edgeColor = new THREE.Color();
  const spectrum = colors.bands.map((color) => new THREE.Color(color));
  let width = 1;
  let height = 1;
  let elapsed = 0;
  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;
  let dragX = 0;
  let dragY = 0;
  let velocityX = 0;
  let velocityY = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  const rotate = (v: number[], a: number, b: number, angle: number) => {
    const x = v[a];
    const y = v[b];
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    v[a] = x * c - y * s;
    v[b] = x * s + y * c;
  };
  const render = (time: number, px: number, py: number, dx: number, dy: number) => {
    vertices.forEach((vertex, i) => {
      const v = vertex.slice();
      rotate(v, 0, 3, 0.44 + time * 0.21);
      rotate(v, 2, 3, -0.3 + time * 0.13);
      rotate(v, 0, 1, px * 0.35 + dx);
      rotate(v, 1, 3, py * 0.3 + dy);
      const scale = 1.35 / (2.6 - v[3]);
      const p = projected[i];
      p[0] = v[0] * scale;
      p[1] = v[1] * scale;
      p[2] = v[2] * scale;
      p[3] = v[3];
      pointPositions.set(p.slice(0, 3), i * 3);
      const color = vertex[2] === -1 && vertex[3] === -1 ? spectrum[(i + Math.floor(time * 0.5)) % spectrum.length] : silver;
      pointColors.set([color.r, color.g, color.b], i * 3);
    });
    edges.forEach(([a, b], i) => {
      const pa = projected[a];
      const pb = projected[b];
      linePositions.set(pa.slice(0, 3), i * 6);
      linePositions.set(pb.slice(0, 3), i * 6 + 3);
      const depth = Math.max(0, Math.min(1, ((pa[3] + pb[3]) / 2 + 2) / 4));
      edgeColor.copy(silver).lerp(carbon, 0.16 + depth * 0.64);
      lineColors.set([edgeColor.r, edgeColor.g, edgeColor.b, edgeColor.r, edgeColor.g, edgeColor.b], i * 6);
    });
    const starts = lineGeometry.getAttribute("instanceStart") as InstanceType<typeof THREE.InterleavedBufferAttribute>;
    const colorStarts = lineGeometry.getAttribute("instanceColorStart") as InstanceType<typeof THREE.InterleavedBufferAttribute>;
    starts.data.array.set(linePositions);
    starts.data.needsUpdate = true;
    colorStarts.data.array.set(lineColors);
    colorStarts.data.needsUpdate = true;
    pointGeometry.getAttribute("position").needsUpdate = true;
    pointGeometry.getAttribute("color").needsUpdate = true;
    trailMaterial.uniforms.uTime.value = time;
    trailMaterial.uniforms.uPointer.value.set(px, py);
    renderer.render(scene, camera);
  };

  return {
    resize(w, h, dpr) {
      width = w;
      height = h;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      lineMaterial.resolution.set(w, h);
      trailMaterial.uniforms.uDpr.value = dpr;
      const viewWidth = 2 * Math.tan(THREE.MathUtils.degToRad(35 / 2)) * camera.position.z * camera.aspect;
      root.position.x = w / h > 1.2 ? viewWidth * 0.23 : 0;
    },
    frame(_time, dt) {
      elapsed += dt;
      const ease = 1 - Math.exp(-dt * 5);
      smoothX += (pointerX - smoothX) * ease;
      smoothY += (pointerY - smoothY) * ease;
      if (!dragging) {
        dragX += velocityX * dt;
        dragY += velocityY * dt;
        velocityX *= Math.exp(-dt * 2);
        velocityY *= Math.exp(-dt * 2);
      }
      render(elapsed, smoothX, smoothY, dragX, dragY);
    },
    still() {
      dragging = false;
      pointerX = pointerY = smoothX = smoothY = dragX = dragY = velocityX = velocityY = 0;
      render(0, 0, 0, 0, 0);
    },
    pointer(x, y, inside) {
      pointerX = inside ? (x / width) * 2 - 1 : 0;
      pointerY = inside ? 1 - (y / height) * 2 : 0;
      if (inside && dragging) {
        const dx = (x - lastX) / width * 4;
        const dy = (y - lastY) / height * 4;
        dragX += dx;
        dragY += dy;
        velocityX = dx * 30;
        velocityY = dy * 30;
      }
      if (!inside) dragging = false;
      lastX = x;
      lastY = y;
    },
    press(x, y, down) {
      dragging = down;
      lastX = x;
      lastY = y;
    },
    dispose() {
      lineGeometry.dispose();
      lineMaterial.dispose();
      pointGeometry.dispose();
      pointMaterial.dispose();
      trailGeometry.dispose();
      trailMaterial.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

export function H06Holon3D() {
  return <SurfaceHost create={createTesseractSurface} />;
}
