"use client";

import type { Group } from "three";
import { SurfaceHost, type Surface, type SurfaceContext } from "@/components/nm/v2/lab/heroes/surface-host";

const SPEEDS = [0.18, -0.27, 0.39];
const OPACITIES = [1, 0.6, 0.35];

const SPHERE_VERTEX = `
varying vec3 vLocal;
varying vec3 vNormal;
void main() {
  vLocal = position;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const SPHERE_FRAGMENT = `
uniform vec3 uStops[5];
uniform float uRadius;
varying vec3 vLocal;
varying vec3 vNormal;
void main() {
  float t = clamp((vLocal.x / uRadius) * 0.5 + 0.5, 0.0, 1.0) * 4.0;
  int i = int(min(floor(t), 3.0));
  vec3 a = uStops[0];
  vec3 b = uStops[1];
  if (i == 1) { a = uStops[1]; b = uStops[2]; }
  if (i == 2) { a = uStops[2]; b = uStops[3]; }
  if (i == 3) { a = uStops[3]; b = uStops[4]; }
  vec3 color = mix(a, b, t - float(i));
  float light = 0.62 + 0.38 * max(dot(normalize(vNormal), normalize(vec3(-0.4, 0.6, 0.7))), 0.0);
  gl_FragColor = vec4(color * light, 1.0);
}`;

async function createHolonSurface({ host, colors }: SurfaceContext): Promise<Surface> {
  const THREE = await import("three");
  const { RoundedBoxGeometry } = await import("three/examples/jsm/geometries/RoundedBoxGeometry.js");

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = "xp-canvas";
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.set(0, 0, 11);
  const root = new THREE.Group();
  scene.add(root);

  const geometries: { dispose: () => void }[] = [];
  const materials: { dispose: () => void }[] = [];
  const axis = new THREE.Vector3(1, 1, 1).normalize();
  const groups: Group[] = [];
  let parent: Group = root;
  let half = 1.55;
  const base = half * 2;

  for (let level = 0; level < 3; level += 1) {
    const size = base * 0.55 ** level;
    const group = new THREE.Group();
    if (level > 0) {
      const offset = size ? half - size / 2 : 0;
      group.position.set(offset, offset, offset);
    }
    const box = new RoundedBoxGeometry(size, size, size, 4, size * 0.14);
    const edges = new THREE.EdgesGeometry(box, 3);
    const material = new THREE.LineBasicMaterial({
      color: new THREE.Color(colors.silver),
      transparent: true,
      opacity: OPACITIES[level],
    });
    group.add(new THREE.LineSegments(edges, material));
    geometries.push(box, edges);
    materials.push(material);
    parent.add(group);
    groups.push(group);
    parent = group;
    half = size / 2;
  }

  const sphereRadius = half * 0.52;
  const sphereGeometry = new THREE.SphereGeometry(sphereRadius, 40, 24);
  const sphereMaterial = new THREE.ShaderMaterial({
    vertexShader: SPHERE_VERTEX,
    fragmentShader: SPHERE_FRAGMENT,
    uniforms: {
      uStops: { value: colors.spectrumRgb.map((c) => new THREE.Vector3(c[0], c[1], c[2])) },
      uRadius: { value: sphereRadius },
    },
  });
  parent.add(new THREE.Mesh(sphereGeometry, sphereMaterial));
  geometries.push(sphereGeometry);
  materials.push(sphereMaterial);

  let yaw = -0.55;
  let pitch = 0.42;
  let yawVelocity = 0;
  let pitchVelocity = 0;
  let hoverX = 0;
  let hoverY = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let width = 1;
  let height = 1;

  const layout = () => {
    const wide = width / height > 1.2;
    root.position.x = wide ? 2.5 : 0;
    root.scale.setScalar(wide ? 1 : 0.8);
  };

  const render = () => {
    root.rotation.set(pitch + hoverY * 0.25, yaw + hoverX * 0.35, 0);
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
      layout();
    },
    frame(_time, dt) {
      if (!dragging) {
        yawVelocity += (0.22 - yawVelocity) * Math.min(dt * 2.4, 1);
        pitchVelocity *= 1 - Math.min(dt * 3, 1);
      }
      yaw += yawVelocity * dt;
      pitch += pitchVelocity * dt;
      pitch = Math.max(-1.2, Math.min(1.2, pitch));
      groups.forEach((group, i) => group.rotateOnAxis(axis, SPEEDS[i] * dt));
      render();
    },
    still() {
      render();
    },
    pointer(x, y, inside) {
      if (inside) {
        hoverX = (x / width - 0.5) * 2;
        hoverY = (y / height - 0.5) * 2;
        if (dragging) {
          yawVelocity = ((x - lastX) / width) * 9;
          pitchVelocity = ((y - lastY) / height) * 9;
          yaw += (x - lastX) * 0.008;
          pitch += (y - lastY) * 0.008;
        }
        lastX = x;
        lastY = y;
      } else {
        hoverX = 0;
        hoverY = 0;
        dragging = false;
      }
    },
    press(x, y, down) {
      dragging = down;
      lastX = x;
      lastY = y;
    },
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

export function H06Holon3D() {
  return <SurfaceHost create={createHolonSurface} />;
}
