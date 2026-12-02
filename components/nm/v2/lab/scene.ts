/*
 * Shared scene model for code-drawn brand pieces. Pure data: no imports, so a
 * plain Node script can load it (type stripping) and export the very same
 * geometry as standalone SVG files. React renders it through scene-svg.tsx.
 */

export type Paint = "ink" | "spectrum" | "ground";
export type FontKey = "sans" | "serif" | "mono";

export type Prim =
  | {
      k: "path";
      d: string;
      stroke?: Paint;
      sw?: number;
      fill?: Paint;
      cap?: "round" | "butt" | "square";
      join?: "round" | "miter" | "bevel";
      opacity?: number;
      gx?: [number, number];
    }
  | {
      k: "circle";
      cx: number;
      cy: number;
      r: number;
      fill?: Paint;
      stroke?: Paint;
      sw?: number;
      opacity?: number;
      gx?: [number, number];
    }
  | {
      k: "rect";
      x: number;
      y: number;
      w: number;
      h: number;
      rx?: number;
      fill?: Paint;
      stroke?: Paint;
      sw?: number;
      opacity?: number;
    }
  | {
      k: "text";
      x: number;
      y: number;
      s: string;
      font: FontKey;
      size: number;
      weight: number;
      ls?: number;
      fill: Paint;
      xs?: number[];
      anchor?: "start" | "middle" | "end";
      opacity?: number;
    }
  | {
      k: "textpath";
      id: string;
      d: string;
      s: string;
      font: FontKey;
      size: number;
      weight: number;
      ls: number;
      fill: Paint;
    }
  | { k: "g"; transform: string; prims: Prim[] };

export type Scene = {
  id: string;
  title: string;
  viewBox: [number, number, number, number];
  prims: Prim[];
};

export const SPECTRUM_HEX = {
  teal: "#5BADA0",
  blue: "#465DCF",
  violet: "#965CCB",
  rose: "#DC5E89",
  amber: "#D9A45E",
} as const;

export const SPECTRUM_STOPS: readonly (readonly [keyof typeof SPECTRUM_HEX, number])[] = [
  ["teal", 0],
  ["blue", 0.25],
  ["violet", 0.5],
  ["rose", 0.75],
  ["amber", 1],
];

export const FONT_FAMILIES: Record<FontKey, string> = {
  sans: "IBM Plex Sans",
  serif: "Source Serif 4",
  mono: "JetBrains Mono",
};

export const FONT_CSS_VARS: Record<FontKey, string> = {
  sans: "--font-plex-sans",
  serif: "--font-source-serif",
  mono: "--font-jetbrains-mono",
};

export const n2 = (value: number) => String(Math.round(value * 100) / 100);

export function gradientRange(prim: Prim): [number, number] | null {
  if (prim.k === "g" || prim.k === "text" || prim.k === "textpath") return null;
  const spectral = prim.fill === "spectrum" || prim.stroke === "spectrum";
  if (!spectral) return null;
  if (prim.k === "circle") return prim.gx ?? [prim.cx - prim.r, prim.cx + prim.r];
  if (prim.k === "rect") return [prim.x, prim.x + prim.w];
  return prim.gx ?? null;
}

/** Closed polygon with rounded corners (one radius, or one per vertex), as an SVG path. */
export function roundedPoly(
  points: readonly (readonly [number, number])[],
  radius: number | readonly number[],
): string {
  const count = points.length;
  let d = "";
  for (let i = 0; i < count; i += 1) {
    const prev = points[(i + count - 1) % count];
    const cur = points[i];
    const r = typeof radius === "number" ? radius : radius[i];
    const next = points[(i + 1) % count];
    const toPrev = [prev[0] - cur[0], prev[1] - cur[1]];
    const toNext = [next[0] - cur[0], next[1] - cur[1]];
    const lenPrev = Math.hypot(toPrev[0], toPrev[1]);
    const lenNext = Math.hypot(toNext[0], toNext[1]);
    const cosA = (toPrev[0] * toNext[0] + toPrev[1] * toNext[1]) / (lenPrev * lenNext);
    const angle = Math.acos(Math.max(-1, Math.min(1, cosA)));
    const cut = Math.min(r / Math.tan(angle / 2), lenPrev / 2, lenNext / 2);
    const rr = cut * Math.tan(angle / 2);
    const a = [cur[0] + (toPrev[0] / lenPrev) * cut, cur[1] + (toPrev[1] / lenPrev) * cut];
    const b = [cur[0] + (toNext[0] / lenNext) * cut, cur[1] + (toNext[1] / lenNext) * cut];
    const cross = toPrev[0] * toNext[1] - toPrev[1] * toNext[0];
    const sweep = cross < 0 ? 1 : 0;
    d += `${i === 0 ? "M" : "L"}${n2(a[0])} ${n2(a[1])}A${n2(rr)} ${n2(rr)} 0 0 ${sweep} ${n2(b[0])} ${n2(b[1])}`;
  }
  return `${d}Z`;
}
