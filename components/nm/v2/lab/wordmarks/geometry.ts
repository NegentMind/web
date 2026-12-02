import { MARK_INK, MARK_SCENES } from "../marks/geometry";
import { n2, type Prim, type Scene } from "../scene";
import {
  CAPS,
  CAP_HEIGHT,
  MATRIX,
  STENCIL,
  STENCIL_SW,
  X_HEIGHT,
  layoutWord,
  strokePath,
  tittle,
  type Layout,
} from "./glyphs";

/*
 * Round 2 wordmarks and lockups: the single geometry source (see
 * marks/geometry.ts). Everything is in font units on the 1000 em; a piece
 * keeps y up internally (`top`/`bottom` are y-up ink extents) and is turned
 * into a y-down scene with a tight viewBox.
 */

export type WordmarkId =
  | "W-01" | "W-02" | "W-03" | "W-04" | "W-05"
  | "W-06" | "W-07" | "W-08" | "W-09" | "W-10";
export type LockupId = "L-01" | "L-02" | "L-03";

type Piece = { prims: Prim[]; x0: number; x1: number; top: number; bottom: number };

const toScene = (id: string, title: string, piece: Piece): Scene => ({
  id,
  title,
  viewBox: [piece.x0, -piece.top, piece.x1 - piece.x0, piece.top - piece.bottom],
  prims: piece.prims,
});

type StrokeStyle = {
  cap?: "round" | "butt" | "square";
  join?: "round" | "miter" | "bevel";
  from?: number;
  to?: number;
  dy?: number;
  dx?: number;
  opacity?: number;
};

function strokes(layout: Layout, style: StrokeStyle = {}): Prim {
  const { cap = "round", join = "round", from = 0, to, dy = 0, dx = 0, opacity } = style;
  const d = layout.glyphs
    .slice(from, to)
    .map((g) => strokePath(g.glyph.cmds, g.dx + dx, g.sx, -dy))
    .join("");
  return { k: "path", d, stroke: "ink", sw: layout.sw, cap, join, opacity };
}

function tittles(layout: Layout, dx = 0, dy = 0): { prims: Prim[]; top: number } {
  const { cy, r } = tittle(layout.sw);
  const prims: Prim[] = [];
  let top = -Infinity;
  for (const g of layout.glyphs) {
    if (g.glyph.dot === undefined) continue;
    prims.push({
      k: "circle",
      cx: g.dx + g.glyph.dot * g.sx + dx,
      cy: -(cy + dy),
      r,
      fill: "spectrum",
    });
    top = Math.max(top, cy + dy + r);
  }
  return { prims, top };
}

function closingDot(layout: Layout, radius: number, rightEdge = layout.x1, gap = 0.6 * layout.sw, dx = 0, dy = 0): Prim {
  return {
    k: "circle",
    cx: rightEdge + gap + radius + dx,
    cy: -(layout.bottom + radius + dy),
    r: radius,
    fill: "spectrum",
  };
}

const dotRight = (dot: Prim) => (dot.k === "circle" ? dot.cx + dot.r : 0);

/* ---- W-01 / W-02 --------------------------------------------------------- */

function w01(): Piece {
  const layout = layoutWord("negent mind", { sw: 80 });
  const dots = tittles(layout);
  return {
    prims: [strokes(layout), ...dots.prims],
    x0: layout.x0,
    x1: layout.x1,
    top: Math.max(layout.top, dots.top),
    bottom: layout.bottom,
  };
}

function w02(): Piece {
  const layout = layoutWord("negentmind", { sw: 80 });
  const dots = tittles(layout);
  return {
    prims: [
      strokes(layout, { to: 6 }),
      strokes(layout, { from: 6, opacity: 0.55 }),
      ...dots.prims,
    ],
    x0: layout.x0,
    x1: layout.x1,
    top: Math.max(layout.top, dots.top),
    bottom: layout.bottom,
  };
}

/* ---- W-03 Estarcido ------------------------------------------------------ */

function w03(): Piece {
  const layout = layoutWord("NEGENT MIND", {
    sw: STENCIL_SW,
    table: STENCIL,
    wordSpace: 0.55 * X_HEIGHT,
  });
  const dot = closingDot(layout, 0.6 * STENCIL_SW);
  return {
    prims: [strokes(layout, { cap: "butt", join: "miter" }), dot],
    x0: layout.x0,
    x1: dotRight(dot),
    top: layout.top,
    bottom: layout.bottom,
  };
}

/* ---- W-04 Instrumento extendido ------------------------------------------ */

function w04(): Piece {
  const layout = layoutWord("NEGENT MIND", { sw: 40, sx: 1.35, tracking: 350, table: CAPS });
  const dot = closingDot(layout, 40, layout.x1, 350);
  return {
    prims: [strokes(layout, { cap: "square", join: "miter" }), dot],
    x0: layout.x0,
    x1: dotRight(dot),
    top: layout.top,
    bottom: layout.bottom,
  };
}

/* ---- W-05 Cabecera apilada ----------------------------------------------- */

const MONO_ADVANCE = 0.6;

function w05(): Piece {
  const sw = 110;
  const line1 = layoutWord("NEGENT", { sw, table: CAPS });
  const natural = layoutWord("MIND", { sw, table: CAPS });
  const width = line1.x1 - line1.x0;
  const tracking = (width - (natural.x1 - natural.x0)) / 3;
  const line2 = layoutWord("MIND", { sw, table: CAPS, tracking });
  const shift = line1.x0 - line2.x0;
  const base2 = -(CAP_HEIGHT + sw + 260);
  const ruleY = (line1.bottom + (base2 + CAP_HEIGHT + sw / 2)) / 2;
  const captionSize = 190;
  const caption = "APPLIED AI RESEARCH";
  const advance = captionSize * MONO_ADVANCE;
  const ls = (width - caption.length * advance) / (caption.length - 1);
  const captionBase = line2.bottom + base2 - 200 - 0.73 * captionSize;
  const dot = closingDot(line2, 0.6 * sw, line2.x1 + shift, 0.6 * sw, 0, base2);
  return {
    prims: [
      strokes(line1),
      strokes(line2, { dx: shift, dy: base2 }),
      { k: "path", d: `M${n2(line1.x0)} ${n2(-ruleY)}H${n2(line1.x1)}`, stroke: "ink", sw: 10, cap: "butt" },
      { k: "text", x: line1.x0, y: -captionBase, s: caption, font: "mono", size: captionSize, weight: 400, ls, fill: "ink" },
      dot,
    ],
    x0: line1.x0,
    x1: Math.max(line1.x1, dotRight(dot)),
    top: line1.top,
    bottom: captionBase - 0.2 * captionSize,
  };
}

/* ---- W-06 Serif editorial ------------------------------------------------ */

const SERIF_ADVANCES: Record<string, number> = {
  N: 732, e: 515, g: 530, n: 611, t: 341, " ": 224, M: 899, "ı": 307, d: 580,
};

function w06(): Piece {
  const size = 720;
  const text = "Negent Mınd";
  const xs: number[] = [];
  let pen = 0;
  let tittleX = 0;
  for (const ch of text) {
    xs.push(pen);
    if (ch === "ı") tittleX = pen + (SERIF_ADVANCES[ch] / 2) * (size / 1000);
    pen += SERIF_ADVANCES[ch] * (size / 1000);
  }
  return {
    prims: [
      { k: "text", x: 0, y: 0, xs, s: text, font: "serif", size, weight: 600, fill: "ink" },
      { k: "circle", cx: tittleX, cy: -0.655 * size, r: 0.062 * size, fill: "spectrum" },
    ],
    x0: 0,
    x1: pen,
    top: 0.78 * size,
    bottom: -0.22 * size,
  };
}

/* ---- W-07 Dos registros -------------------------------------------------- */

function w07(): Piece {
  const sw = 80;
  const layout = layoutWord("negent", { sw });
  const inkXHeight = X_HEIGHT + sw;
  const monoSize = inkXHeight / 0.55;
  const start = layout.x1 + 0.35 * inkXHeight;
  const base = -sw / 2;
  const monoEnd = start + 4 * MONO_ADVANCE * monoSize;
  const dot = closingDot(layout, 0.6 * sw, monoEnd - 0.1 * monoSize, 0.6 * sw);
  return {
    prims: [
      strokes(layout),
      { k: "text", x: start, y: -base, s: "mind", font: "mono", size: monoSize, weight: 400, fill: "ink" },
      dot,
    ],
    x0: layout.x0,
    x1: dotRight(dot),
    top: layout.top,
    bottom: layout.bottom,
  };
}

/* ---- W-08 Mayúscula redonda pesada --------------------------------------- */

function w08(): Piece {
  const layout = layoutWord("NEGENT MIND", { sw: 150, tracking: -10, table: CAPS });
  const dot = closingDot(layout, 0.6 * 150);
  return {
    prims: [strokes(layout), dot],
    x0: layout.x0,
    x1: dotRight(dot),
    top: layout.top,
    bottom: layout.bottom,
  };
}

/* ---- W-09 Matriz de puntos ----------------------------------------------- */

function w09(): Piece {
  const cell = 100;
  const radius = 0.42 * cell;
  const text = "NEGENT MIND";
  const dots: { cx: number; cy: number; last: boolean }[] = [];
  let pen = 0;
  let lastStart = 0;
  let lastEnd = 0;
  [...text].forEach((ch, index) => {
    if (ch === " ") {
      pen += 2 * cell;
      return;
    }
    const isLast = index === text.length - 1;
    MATRIX[ch].forEach((row, r) => {
      [...row].forEach((bit, c) => {
        if (bit === "1") dots.push({ cx: pen + c * cell, cy: r * cell, last: isLast });
      });
    });
    if (isLast) {
      lastStart = pen;
      lastEnd = pen + 4 * cell;
    }
    pen += 6 * cell;
  });
  const range: [number, number] = [lastStart - radius, lastEnd + radius];
  return {
    prims: dots.map<Prim>((dot) =>
      dot.last
        ? { k: "circle", cx: dot.cx, cy: dot.cy, r: radius, fill: "spectrum", gx: range }
        : { k: "circle", cx: dot.cx, cy: dot.cy, r: radius, fill: "ink" },
    ),
    x0: -radius,
    x1: lastEnd + radius,
    top: radius,
    bottom: -(6 * cell + radius),
  };
}

/* ---- W-10 Anomalía ------------------------------------------------------- */

function w10(): Piece {
  const sw = 100;
  const layout = layoutWord("NEGENT MIND", { sw, table: CAPS });
  const index = layout.glyphs.length - 3;
  const capsule = layout.glyphs[index];
  const x = capsule.dx;
  return {
    prims: [
      strokes(layout, { to: index }),
      strokes(layout, { from: index + 1 }),
      {
        k: "path",
        d: `M${n2(x)} 0V${n2(-CAP_HEIGHT)}`,
        stroke: "spectrum",
        sw,
        cap: "round",
        gx: [x - sw / 2, x + sw / 2],
      },
    ],
    x0: layout.x0,
    x1: layout.x1,
    top: layout.top,
    bottom: layout.bottom,
  };
}

const WORDMARK_PIECES: Record<WordmarkId, { title: string; piece: () => Piece }> = {
  "W-01": { title: "Minúscula geométrica", piece: w01 },
  "W-02": { title: "Una palabra, dos tonos", piece: w02 },
  "W-03": { title: "Estarcido", piece: w03 },
  "W-04": { title: "Instrumento extendido", piece: w04 },
  "W-05": { title: "Cabecera apilada", piece: w05 },
  "W-06": { title: "Serif editorial", piece: w06 },
  "W-07": { title: "Dos registros", piece: w07 },
  "W-08": { title: "Mayúscula redonda pesada", piece: w08 },
  "W-09": { title: "Matriz de puntos", piece: w09 },
  "W-10": { title: "Anomalía", piece: w10 },
};

export const WORDMARK_SCENES = Object.fromEntries(
  Object.entries(WORDMARK_PIECES).map(([id, { title, piece }]) => [id, () => toScene(id, title, piece())]),
) as Record<WordmarkId, () => Scene>;

export const WORDMARK_IDS = Object.keys(WORDMARK_PIECES) as WordmarkId[];

/* ---- Lockups ------------------------------------------------------------- */

function markPrims(id: "I-01" | "I-02" | "I-07"): Prim[] {
  return MARK_SCENES[id]().prims;
}

function l01(): Piece {
  const word = w01();
  const ink = MARK_INK["I-02"] as readonly [number, number, number, number];
  const scale = (1.6 * X_HEIGHT) / (ink[3] - ink[1]);
  const markWidth = (ink[2] - ink[0]) * scale;
  const tx = -ink[0] * scale;
  const ty = -X_HEIGHT / 2 - ((ink[1] + ink[3]) / 2) * scale;
  const wordShift = markWidth + 0.5 * X_HEIGHT - word.x0;
  return {
    prims: [
      { k: "g", transform: `translate(${n2(tx)} ${n2(ty)}) scale(${n2(scale)})`, prims: markPrims("I-02") },
      { k: "g", transform: `translate(${n2(wordShift)} 0)`, prims: word.prims },
    ],
    x0: 0,
    x1: wordShift + word.x1,
    top: Math.max(word.top, X_HEIGHT / 2 + 0.8 * X_HEIGHT),
    bottom: word.bottom,
  };
}

function l02(): Piece {
  const word = w08();
  const ink = MARK_INK["I-01"] as readonly [number, number, number, number];
  const scale = (1.4 * CAP_HEIGHT) / (ink[3] - ink[1]);
  const markHeight = 1.4 * CAP_HEIGHT;
  const markBottom = word.top + 0.6 * CAP_HEIGHT;
  const markTop = markBottom + markHeight;
  const centre = (word.x0 + word.x1) / 2;
  const tx = centre - ((ink[0] + ink[2]) / 2) * scale;
  const ty = -markTop - ink[1] * scale;
  const markHalf = ((ink[2] - ink[0]) * scale) / 2;
  return {
    prims: [
      { k: "g", transform: `translate(${n2(tx)} ${n2(ty)}) scale(${n2(scale)})`, prims: markPrims("I-01") },
      ...word.prims,
    ],
    x0: Math.min(word.x0, centre - markHalf),
    x1: Math.max(word.x1, centre + markHalf),
    top: markTop,
    bottom: word.bottom,
  };
}

function l03(): Scene {
  const radius = 78.5;
  const size = 13;
  const label = "NEGENT MIND · APPLIED AI RESEARCH ·";
  const circumference = 2 * Math.PI * radius;
  const ls = (circumference - label.length * MONO_ADVANCE * size) / label.length;
  const scale = 0.7;
  return {
    id: "L-03",
    title: "Sello",
    viewBox: [0, 0, 200, 200],
    prims: [
      { k: "circle", cx: 100, cy: 100, r: 96, stroke: "ink", sw: 1.5 },
      {
        k: "textpath",
        id: "ring",
        d: `M100 ${n2(100 - radius)}A${radius} ${radius} 0 1 1 99.99 ${n2(100 - radius)}`,
        s: label,
        font: "mono",
        size,
        weight: 400,
        ls,
        fill: "ink",
      },
      { k: "circle", cx: 100, cy: 100, r: 66, stroke: "ink", sw: 1.5 },
      {
        k: "g",
        transform: `translate(${n2(100 - 32 * scale)} ${n2(100 - 32 * scale)}) scale(${scale})`,
        prims: markPrims("I-07"),
      },
    ],
  };
}

export const LOCKUP_SCENES: Record<LockupId, () => Scene> = {
  "L-01": () => toScene("L-01", "Horizontal", l01()),
  "L-02": () => toScene("L-02", "Apilado", l02()),
  "L-03": l03,
};

export const LOCKUP_IDS = Object.keys(LOCKUP_SCENES) as LockupId[];
