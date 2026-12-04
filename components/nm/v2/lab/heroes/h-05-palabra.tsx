"use client";

import { SurfaceHost, type Surface, type SurfaceContext } from "@/components/nm/v2/lab/heroes/surface-host";
import { spectrumAt } from "@/components/nm/v2/lab/heroes/use-brand-colors";
import type { LabProps } from "@/components/nm/v2/lab/registry";

const COUNT = 2400;
const CYCLE_SECONDS = 4.5;
const REPEL_RADIUS = 90;
const FALLBACK_WORDS = ["AUTOMATIZABLE", "DELEGABLE", "AUDITABLE", "SEGURO"];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

type Targets = { xs: Float32Array; ys: Float32Array };

function createWordSurface({ host, colors, words }: SurfaceContext): Surface {
  const list = (words.length ? [...words] : FALLBACK_WORDS).map((word) => word.toUpperCase());
  const canvas = document.createElement("canvas");
  canvas.className = "xp-canvas";
  host.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const px = new Float32Array(COUNT);
  const py = new Float32Array(COUNT);
  const vx = new Float32Array(COUNT);
  const vy = new Float32Array(COUNT);
  const cache = new Map<number, Targets>();
  const silver = colors.silverRgb;
  const random = rng(7);
  let width = 0;
  let height = 0;
  let dpr = 1;
  let index = 0;
  let clock = 0;
  let nextSwap = CYCLE_SECONDS;
  let ready = false;
  let pointerX = -1e4;
  let pointerY = -1e4;

  const area = () => ({
    left: width * 0.46,
    top: height * 0.15,
    w: width * 0.5,
    h: height * 0.7,
  });

  const sample = (word: string): Targets => {
    const { left, top, w, h } = area();
    const off = document.createElement("canvas");
    off.width = Math.max(1, Math.round(w));
    off.height = Math.max(1, Math.round(h));
    const octx = off.getContext("2d");
    const xs = new Float32Array(COUNT);
    const ys = new Float32Array(COUNT);
    if (!octx) return { xs, ys };
    const family = colors.fontSans;
    octx.textBaseline = "middle";
    octx.textAlign = "center";
    octx.font = `600 100px ${family}`;
    const measured = octx.measureText(word).width || 1;
    const size = Math.min((off.width * 0.94 * 100) / measured, off.height * 0.5);
    octx.font = `600 ${size}px ${family}`;
    octx.fillStyle = "#fff";
    octx.fillText(word, off.width / 2, off.height / 2);
    const data = octx.getImageData(0, 0, off.width, off.height).data;
    const points: number[] = [];
    const step = 2;
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        if (data[(y * off.width + x) * 4 + 3] > 128) points.push(x, y);
      }
    }
    const total = points.length / 2;
    const order = Array.from({ length: total }, (_, i) => i);
    const shuffle = rng(word.length * 31 + 5);
    for (let i = total - 1; i > 0; i -= 1) {
      const j = Math.floor(shuffle() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const chosen = Array.from({ length: COUNT }, (_, i) => {
      const p = total ? order[i % total] : 0;
      return [
        left + (points[p * 2] ?? 0) + (shuffle() - 0.5) * step,
        top + (points[p * 2 + 1] ?? 0) + (shuffle() - 0.5) * step,
      ] as const;
    }).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    chosen.forEach(([x, y], i) => {
      xs[i] = x;
      ys[i] = y;
    });
    return { xs, ys };
  };

  const targets = (): Targets => {
    const key = index % list.length;
    let found = cache.get(key);
    if (!found) {
      found = sample(list[key]);
      cache.set(key, found);
    }
    return found;
  };

  const scatter = () => {
    for (let i = 0; i < COUNT; i += 1) {
      px[i] = random() * width;
      py[i] = random() * height;
      vx[i] = (random() - 0.5) * 40;
      vy[i] = (random() - 0.5) * 40;
    }
  };

  const draw = (time: number) => {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const { left, w } = area();
    const phase = (time * 0.08) % 1;
    const bandX = left + phase * w;
    const half = w * 0.2;
    const t = targets();
    for (let i = 0; i < COUNT; i += 1) {
      const u = (px[i] - bandX) / half;
      const weight = Math.abs(u) < 1 ? (1 - Math.abs(u)) ** 1.2 : 0;
      const spectral = spectrumAt(colors, (u + 1) / 2);
      const r = silver[0] + (spectral[0] - silver[0]) * weight;
      const g = silver[1] + (spectral[1] - silver[1]) * weight;
      const b = silver[2] + (spectral[2] - silver[2]) * weight;
      const dx = t.xs[i] - px[i];
      const dy = t.ys[i] - py[i];
      const far = Math.min(Math.hypot(dx, dy) / 160, 1);
      ctx.globalAlpha = 0.95 - far * 0.55;
      ctx.fillStyle = `rgb(${(r * 255) | 0},${(g * 255) | 0},${(b * 255) | 0})`;
      ctx.fillRect(px[i] - 1, py[i] - 1, 2, 2);
    }
    ctx.globalAlpha = 1;
  };

  return {
    resize(w, h, ratio) {
      width = w;
      height = h;
      dpr = ratio;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      cache.clear();
      if (!ready) {
        scatter();
        ready = true;
      }
    },
    frame(time, dt) {
      clock += dt;
      if (clock >= nextSwap) {
        index = (index + 1) % list.length;
        nextSwap += CYCLE_SECONDS;
      }
      const t = targets();
      const step = Math.min(dt, 0.033);
      for (let i = 0; i < COUNT; i += 1) {
        let ax = (t.xs[i] - px[i]) * 38 - vx[i] * 11;
        let ay = (t.ys[i] - py[i]) * 38 - vy[i] * 11;
        const dx = px[i] - pointerX;
        const dy = py[i] - pointerY;
        const d2 = dx * dx + dy * dy;
        if (d2 < REPEL_RADIUS * REPEL_RADIUS && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const push = (1 - d / REPEL_RADIUS) ** 2 * 5200;
          ax += (dx / d) * push;
          ay += (dy / d) * push;
        }
        vx[i] += ax * step;
        vy[i] += ay * step;
        px[i] += vx[i] * step;
        py[i] += vy[i] * step;
      }
      draw(time);
    },
    still() {
      const t = targets();
      for (let i = 0; i < COUNT; i += 1) {
        px[i] = t.xs[i];
        py[i] = t.ys[i];
        vx[i] = 0;
        vy[i] = 0;
      }
      draw(4);
    },
    pointer(x, y, inside) {
      pointerX = inside ? x : -1e4;
      pointerY = inside ? y : -1e4;
    },
    dispose() {
      canvas.remove();
    },
  };
}

export function H05Palabra({ words }: LabProps) {
  return <SurfaceHost create={createWordSurface} words={words} />;
}
