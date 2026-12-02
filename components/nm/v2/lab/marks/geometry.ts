import { n2, roundedPoly, type Prim, type Scene } from "../scene";

/*
 * Round 2 isotipos: the single geometry source. scene-svg.tsx renders these in
 * React and the export script writes the same scenes as standalone SVG, so the
 * website and the files can never drift apart. Every mark lives in a 64-unit
 * square, drawn bare (no plate), optical safe area 8..56.
 */

export type MarkId =
  | "I-01"
  | "I-02"
  | "I-03"
  | "I-04"
  | "I-05"
  | "I-06"
  | "I-07"
  | "I-08"
  | "I-09"
  | "I-10";

const VIEW: Scene["viewBox"] = [0, 0, 64, 64];
const PHI = 1.618033988749895;

/** Ink bounding boxes (x0, y0, x1, y1) for the marks that lockups reuse. */
export const MARK_INK: Partial<Record<MarkId, readonly [number, number, number, number]>> = {
  "I-01": [8.4, 8.4, 56.4, 56.4],
  "I-02": [10, 7, 54, 58],
  "I-07": [4.5, 4.5, 59.5, 59.5],
};

const mark = (id: MarkId, title: string, prims: Prim[]): Scene => ({
  id,
  title,
  viewBox: VIEW,
  prims,
});

/* ---- I-01 Emergencia ---------------------------------------------------- */

const GRID = [12, 22, 32, 42, 52] as const;
const LETTER_CELLS = new Set([
  "0,1", "0,2", "0,3", "0,4",
  "1,0", "2,0",
  "3,1", "3,2", "3,3", "3,4",
]);
const JITTER: readonly (readonly [number, number])[] = [
  [-1.8, 1.2], [2.1, -0.9], [-0.6, -2.3], [1.4, 2.0], [-2.4, -0.4], [0.8, 1.7], [2.3, 1.1],
  [-1.1, 2.4], [1.9, -1.6], [-2.0, 0.9], [0.3, -2.1], [-1.5, -1.3], [2.2, 0.2], [-0.9, 1.8],
];

function emergencia(): Scene {
  const prims: Prim[] = [];
  let noise = 0;
  for (let col = 0; col < 5; col += 1) {
    for (let row = 0; row < 5; row += 1) {
      const key = `${col},${row}`;
      if (col === 4 && row === 4) continue;
      const cx = GRID[col];
      const cy = GRID[row];
      if (LETTER_CELLS.has(key)) {
        prims.push({ k: "circle", cx, cy, r: 3.6, fill: "ink" });
      } else {
        const [dx, dy] = JITTER[noise % JITTER.length];
        noise += 1;
        prims.push({ k: "circle", cx: cx + dx, cy: cy + dy, r: 1.25, fill: "ink", opacity: 0.3 });
      }
    }
  }
  prims.push({ k: "circle", cx: 52, cy: 52, r: 4.4, fill: "spectrum" });
  return mark("I-01", "Emergencia", prims);
}

/* ---- I-02 Arco ---------------------------------------------------------- */

function arco(): Scene {
  return mark("I-02", "Arco", [
    { k: "path", d: "M15 53V29A17 17 0 0 1 49 29V53", stroke: "ink", sw: 10 },
    { k: "circle", cx: 32, cy: 43, r: 6.2, fill: "spectrum" },
  ]);
}

/* ---- I-03 Holón recursivo ----------------------------------------------- */

function holon(): Scene {
  return mark("I-03", "Holón recursivo", [
    { k: "rect", x: 8, y: 8, w: 48, h: 48, rx: 13, stroke: "ink", sw: 5 },
    { k: "rect", x: 26.5, y: 26.5, w: 23, h: 23, rx: 7, stroke: "ink", sw: 4 },
    { k: "rect", x: 33, y: 33, w: 11, h: 11, rx: 3.5, stroke: "ink", sw: 3 },
    { k: "circle", cx: 38.5, cy: 38.5, r: 2.6, fill: "spectrum" },
  ]);
}

/* ---- I-04 Contexto ------------------------------------------------------ */

function contexto(): Scene {
  return mark("I-04", "Contexto", [
    { k: "path", d: "M25 12H19A7 7 0 0 0 12 19V45A7 7 0 0 0 19 52H25", stroke: "ink", sw: 7 },
    { k: "path", d: "M39 12H45A7 7 0 0 1 52 19V45A7 7 0 0 1 45 52H39", stroke: "ink", sw: 7 },
    { k: "circle", cx: 32, cy: 32, r: 7, fill: "spectrum" },
  ]);
}

/* ---- I-05 Convergencia -------------------------------------------------- */

const SPIRAL_WIDTHS = [7, 6, 5, 4, 3.5] as const;

function spiral(): { arcs: { from: [number, number]; to: [number, number]; r: number }[]; limit: [number, number] } {
  const arcs: { from: [number, number]; to: [number, number]; r: number }[] = [];
  let center: [number, number] = [0, 0];
  let angle = Math.PI / 2;
  for (let k = 0; k < 5; k += 1) {
    const r = 26 * PHI ** -k;
    const from: [number, number] = [
      center[0] + r * Math.cos(angle),
      center[1] + r * Math.sin(angle),
    ];
    const endAngle = angle + Math.PI / 2;
    const to: [number, number] = [
      center[0] + r * Math.cos(endAngle),
      center[1] + r * Math.sin(endAngle),
    ];
    arcs.push({ from, to, r });
    const nextR = 26 * PHI ** -(k + 1);
    center = [to[0] - nextR * Math.cos(endAngle), to[1] - nextR * Math.sin(endAngle)];
    angle = endAngle;
  }
  let limitCenter = center;
  let limitAngle = angle;
  for (let k = 5; k < 40; k += 1) {
    const r = 26 * PHI ** -k;
    const endAngle = limitAngle + Math.PI / 2;
    const to: [number, number] = [
      limitCenter[0] + r * Math.cos(endAngle),
      limitCenter[1] + r * Math.sin(endAngle),
    ];
    const nextR = 26 * PHI ** -(k + 1);
    limitCenter = [to[0] - nextR * Math.cos(endAngle), to[1] - nextR * Math.sin(endAngle)];
    limitAngle = endAngle;
  }
  return { arcs, limit: limitCenter };
}


function taperedSpiral(
  arcs: { from: [number, number]; to: [number, number]; r: number }[],
  place: (p: [number, number]) => [number, number],
): Prim {
  const steps = 36;
  const points: { p: [number, number]; w: number }[] = [];
  let center: [number, number] = [0, 0];
  let angle = Math.PI / 2;
  arcs.forEach((arc, k) => {
    const nextWidth = SPIRAL_WIDTHS[Math.min(k + 1, SPIRAL_WIDTHS.length - 1)];
    const prevWidth = SPIRAL_WIDTHS[Math.max(k - 1, 0)];
    for (let s = k === 0 ? 0 : 1; s <= steps; s += 1) {
      const f = s / steps;
      const a = angle + (Math.PI / 2) * f;
      const mid = SPIRAL_WIDTHS[k];
      const w = f < 0.5 ? prevWidth + (mid - prevWidth) * (0.5 + f) : mid + (nextWidth - mid) * (f - 0.5);
      const raw: [number, number] = [center[0] + arc.r * Math.cos(a), center[1] + arc.r * Math.sin(a)];
      points.push({ p: place(raw), w: k === 0 && f < 0.5 ? mid : w });
    }
    const endAngle = angle + Math.PI / 2;
    const nextR = 26 * PHI ** -(k + 1);
    center = [arc.to[0] - nextR * Math.cos(endAngle), arc.to[1] - nextR * Math.sin(endAngle)];
    angle = endAngle;
  });
  const normals = points.map((point, i) => {
    const a = points[Math.max(i - 1, 0)].p;
    const b = points[Math.min(i + 1, points.length - 1)].p;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const t = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    return { t, n: [-t[1], t[0]] };
  });
  const side = (sign: 1 | -1, i: number) =>
    [
      points[i].p[0] + sign * normals[i].n[0] * (points[i].w / 2),
      points[i].p[1] + sign * normals[i].n[1] * (points[i].w / 2),
    ] as const;
  const last = points.length - 1;
  let d = "";
  points.forEach((_, i) => {
    const [x, y] = side(1, i);
    d += `${i === 0 ? "M" : "L"}${n2(x)} ${n2(y)}`;
  });
  const endR = points[last].w / 2;
  const endRight = side(-1, last);
  d += `A${n2(endR)} ${n2(endR)} 0 0 0 ${n2(endRight[0])} ${n2(endRight[1])}`;
  for (let i = last - 1; i >= 0; i -= 1) {
    const [x, y] = side(-1, i);
    d += `L${n2(x)} ${n2(y)}`;
  }
  const startR = points[0].w / 2;
  const startLeft = side(1, 0);
  d += `A${n2(startR)} ${n2(startR)} 0 0 0 ${n2(startLeft[0])} ${n2(startLeft[1])}Z`;
  return { k: "path", d, fill: "ink" };
}

function convergencia(): Scene {
  const { arcs, limit } = spiral();
  const xs: number[] = [];
  const ys: number[] = [];
  arcs.forEach(({ from, to }) => {
    xs.push(from[0], to[0]);
    ys.push(from[1], to[1]);
  });
  const samples = 24;
  let center: [number, number] = [0, 0];
  let angle = Math.PI / 2;
  for (let k = 0; k < arcs.length; k += 1) {
    const r = arcs[k].r;
    for (let s = 0; s <= samples; s += 1) {
      const a = angle + (Math.PI / 2) * (s / samples);
      xs.push(center[0] + r * Math.cos(a));
      ys.push(center[1] + r * Math.sin(a));
    }
    const endAngle = angle + Math.PI / 2;
    const nextR = 26 * PHI ** -(k + 1);
    const to = arcs[k].to;
    center = [to[0] - nextR * Math.cos(endAngle), to[1] - nextR * Math.sin(endAngle)];
    angle = endAngle;
  }
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const scale = 48 / Math.max(maxX - minX, maxY - minY);
  const tx = 32 - ((minX + maxX) / 2) * scale;
  const ty = 32 - ((minY + maxY) / 2) * scale;
  const place = (p: [number, number]): [number, number] => [p[0] * scale + tx, p[1] * scale + ty];
  const prims: Prim[] = [taperedSpiral(arcs, place)];
  const dot = place(limit);
  prims.push({ k: "circle", cx: dot[0], cy: dot[1], r: 4, fill: "spectrum" });
  return mark("I-05", "Convergencia", prims);
}

/* ---- I-06 nm. ----------------------------------------------------------- */

function nm(): Scene {
  const stems = [11, 22, 33, 44];
  const base = 45;
  const spring = 29.5;
  let d = `M${stems[0]} ${base}V${spring}`;
  for (let i = 0; i < 3; i += 1) {
    d += `A5.5 5.5 0 0 1 ${stems[i + 1]} ${spring}V${base}`;
    if (i < 2) d += `V${spring}`;
  }
  return mark("I-06", "nm.", [
    {
      k: "g",
      transform: "translate(-0.6 -2)",
      prims: [
        { k: "path", d, stroke: "ink", sw: 5 },
        { k: "circle", cx: 53, cy: 45, r: 4, fill: "spectrum" },
      ],
    },
  ]);
}

/* ---- I-07 Registro ------------------------------------------------------ */

function registro(): Scene {
  return mark("I-07", "Registro", [
    { k: "circle", cx: 32, cy: 32, r: 20, stroke: "ink", sw: 3.5 },
    { k: "path", d: "M6 32H58M32 6V58", stroke: "ink", sw: 3 },
    { k: "path", d: "M32 32H47A15 15 0 0 1 32 47Z", fill: "spectrum", gx: [32, 47] },
  ]);
}

/* ---- I-08 Ciclo --------------------------------------------------------- */

function ciclo(): Scene {
  const half = (50 * Math.PI) / 180;
  const ex = 43 + 11 * Math.cos(half);
  const ey = 11 * Math.sin(half);
  const top = n2(32 - ey);
  const bottom = n2(32 + ey);
  return mark("I-08", "Ciclo", [
    {
      k: "path",
      d: `M${n2(ex)} ${top}A11 11 0 0 0 43 21H21A11 11 0 0 0 21 43H43A11 11 0 0 0 ${n2(ex)} ${bottom}`,
      stroke: "ink",
      sw: 7,
    },
    { k: "circle", cx: 54, cy: 32, r: 4.5, fill: "spectrum" },
  ]);
}

/* ---- I-09 Pliegue ------------------------------------------------------- */

function pliegue(): Scene {
  return mark("I-09", "Pliegue", [
    {
      k: "path",
      d: roundedPoly([[8, 8], [38, 8], [56, 26], [56, 56], [8, 56]], [10, 2, 2, 10, 10]),
      fill: "ink",
    },
    {
      k: "path",
      d: roundedPoly([[38, 8], [38, 26], [56, 26]], 2),
      fill: "spectrum",
      gx: [38, 56],
      stroke: "ground",
      sw: 1,
    },
  ]);
}

/* ---- I-10 Plomada ------------------------------------------------------- */

function plomada(): Scene {
  return mark("I-10", "Plomada", [
    { k: "path", d: "M20 12H44", stroke: "ink", sw: 6 },
    { k: "path", d: "M32 12V38", stroke: "ink", sw: 3 },
    { k: "circle", cx: 32, cy: 46, r: 9.6, fill: "spectrum" },
  ]);
}

export const MARK_SCENES: Record<MarkId, () => Scene> = {
  "I-01": emergencia,
  "I-02": arco,
  "I-03": holon,
  "I-04": contexto,
  "I-05": convergencia,
  "I-06": nm,
  "I-07": registro,
  "I-08": ciclo,
  "I-09": pliegue,
  "I-10": plomada,
};

export const MARK_IDS = Object.keys(MARK_SCENES) as MarkId[];
