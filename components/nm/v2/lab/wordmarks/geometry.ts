import { n2, type Prim, type Scene } from "../scene";
import { CAPS, CAP_HEIGHT, MATRIX, layoutWord, strokePath, type Layout } from "./glyphs";

export type WordmarkId = "W-06" | "W-09" | "W-10";
type Piece = { prims: Prim[]; x0: number; x1: number; top: number; bottom: number };

const toScene = (id: string, title: string, piece: Piece): Scene => ({
  id, title,
  viewBox: [piece.x0, -piece.top, piece.x1 - piece.x0, piece.top - piece.bottom],
  prims: piece.prims,
});

function strokes(layout: Layout, from = 0, to?: number): Prim {
  const d = layout.glyphs.slice(from, to)
    .map((g) => strokePath(g.glyph.cmds, g.dx, g.sx))
    .join("");
  return { k: "path", d, stroke: "ink", sw: layout.sw, cap: "round", join: "round" };
}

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
    x0: 0, x1: pen, top: 0.78 * size, bottom: -0.22 * size,
  };
}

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
    x0: -radius, x1: lastEnd + radius, top: radius, bottom: -(6 * cell + radius),
  };
}

function w10(): Piece {
  const sw = 100;
  const layout = layoutWord("NEGENT MIND", { sw, table: CAPS });
  const index = layout.glyphs.length - 3;
  const x = layout.glyphs[index].dx;
  return {
    prims: [
      strokes(layout, 0, index),
      strokes(layout, index + 1),
      { k: "path", d: `M${n2(x)} 0V${n2(-CAP_HEIGHT)}`, stroke: "spectrum", sw, cap: "round", gx: [x - sw / 2, x + sw / 2] },
    ],
    x0: layout.x0, x1: layout.x1, top: layout.top, bottom: layout.bottom,
  };
}

const WORDMARK_PIECES: Record<WordmarkId, { title: string; piece: () => Piece }> = {
  "W-06": { title: "Serif editorial", piece: w06 },
  "W-09": { title: "Matriz de puntos", piece: w09 },
  "W-10": { title: "Anomalía", piece: w10 },
};

export const WORDMARK_SCENES = Object.fromEntries(
  Object.entries(WORDMARK_PIECES).map(([id, { title, piece }]) => [id, () => toScene(id, title, piece())]),
) as Record<WordmarkId, () => Scene>;
export const WORDMARK_IDS = Object.keys(WORDMARK_PIECES) as WordmarkId[];

