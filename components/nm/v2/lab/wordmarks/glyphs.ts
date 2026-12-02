/*
 * Round 2 glyph kit: monoline stroked glyphs on a 1000-unit em, drawn as
 * centrelines (y up, baseline 0). Caps are 700 high, lowercase x-height 500,
 * ascender 720, descender -220. Pure data and layout: no imports.
 *
 * Arc convention in the data: SVG semantics with y up, so sweep 1 is
 * counter-clockwise. `strokePath` flips y (and the sweep) into SVG space.
 */

export type Cmd =
  | readonly ["M" | "L", number, number]
  | readonly ["A", number, number, number, number, number, number, number]
  | readonly ["Z"];

export type Glyph = {
  cmds: readonly Cmd[];
  /** Centreline extents. */
  xmin: number;
  xmax: number;
  round: boolean;
  /** Centreline vertical extents, for tight viewBoxes. */
  top: number;
  bottom: number;
  /** Tittle anchor (the i), x relative to the glyph origin. */
  dot?: number;
};

const M = (x: number, y: number): Cmd => ["M", x, y];
const L = (x: number, y: number): Cmd => ["L", x, y];
const A = (rx: number, ry: number, large: 0 | 1, sweep: 0 | 1, x: number, y: number): Cmd => [
  "A",
  rx,
  ry,
  0,
  large,
  sweep,
  x,
  y,
];
const Z: Cmd = ["Z"];

export const X_HEIGHT = 500;
export const CAP_HEIGHT = 700;
export const WORD_SPACE = 0.55 * X_HEIGHT;

const R = 260;
const BOWL: readonly Cmd[] = [M(2 * R, 250), A(R, R, 1, 1, 0, 250), A(R, R, 1, 1, 2 * R, 250)];

const deg = (value: number) => (value * Math.PI) / 180;

export const LOWER: Record<string, Glyph> = {
  n: {
    cmds: [M(0, 0), L(0, 500), M(0, 310), A(200, 200, 0, 0, 400, 310), L(400, 0)],
    xmin: 0,
    xmax: 400,
    round: false,
    top: 510,
    bottom: 0,
  },
  m: {
    cmds: [
      M(0, 0), L(0, 500),
      M(0, 340), A(170, 170, 0, 0, 340, 340), L(340, 0),
      M(340, 340), A(170, 170, 0, 0, 680, 340), L(680, 0),
    ],
    xmin: 0,
    xmax: 680,
    round: false,
    top: 510,
    bottom: 0,
  },
  e: {
    cmds: [
      M(0, 260),
      L(519.8, 260),
      A(R, R, 1, 1, R + R * Math.cos(deg(40)), 250 - R * Math.sin(deg(40))),
    ],
    xmin: 0,
    xmax: 2 * R,
    round: true,
    top: 510,
    bottom: -10,
  },
  g: {
    cmds: [...BOWL, M(2 * R, 500), L(2 * R, -60), A(160, 160, 0, 0, 2 * R - 160, -220), L(270, -220)],
    xmin: 0,
    xmax: 2 * R,
    round: true,
    top: 510,
    bottom: -220,
  },
  t: {
    cmds: [M(140, 640), L(140, 160), A(160, 160, 0, 1, 300, 0), L(370, 0), M(0, 500), L(330, 500)],
    xmin: 0,
    xmax: 370,
    round: false,
    top: 640,
    bottom: 0,
  },
  i: {
    cmds: [M(0, 0), L(0, 500)],
    xmin: 0,
    xmax: 0,
    round: false,
    top: 500,
    bottom: 0,
    dot: 0,
  },
  d: {
    cmds: [...BOWL, M(2 * R, 720), L(2 * R, 0)],
    xmin: 0,
    xmax: 2 * R,
    round: true,
    top: 720,
    bottom: -10,
  },
};

const GCX = 310;
const G_START = deg(38);

export const CAPS: Record<string, Glyph> = {
  N: {
    cmds: [M(0, 0), L(0, 700), L(520, 0), L(520, 700)],
    xmin: 0,
    xmax: 520,
    round: false,
    top: 700,
    bottom: 0,
  },
  E: {
    cmds: [M(420, 700), L(0, 700), L(0, 0), L(420, 0), M(0, 350), L(360, 350)],
    xmin: 0,
    xmax: 420,
    round: false,
    top: 700,
    bottom: 0,
  },
  G: {
    cmds: [
      M(GCX + 310 * Math.cos(G_START), 350 + 355 * Math.sin(G_START)),
      A(310, 355, 1, 1, 2 * GCX, 350),
      L(300, 350),
    ],
    xmin: 0,
    xmax: 2 * GCX,
    round: true,
    top: 705,
    bottom: -5,
  },
  T: {
    cmds: [M(0, 700), L(560, 700), M(280, 700), L(280, 0)],
    xmin: 0,
    xmax: 560,
    round: false,
    top: 700,
    bottom: 0,
  },
  M: {
    cmds: [M(0, 0), L(0, 700), L(350, 315), L(700, 700), L(700, 0)],
    xmin: 0,
    xmax: 700,
    round: false,
    top: 700,
    bottom: 0,
  },
  I: {
    cmds: [M(0, 0), L(0, 700)],
    xmin: 0,
    xmax: 0,
    round: false,
    top: 700,
    bottom: 0,
  },
  D: {
    cmds: [M(0, 0), L(0, 700), L(200, 700), A(320, 350, 0, 0, 200, 0), Z],
    xmin: 0,
    xmax: 520,
    round: true,
    top: 700,
    bottom: 0,
  },
};

/** Optical kerning (units on the 1000 em; negative tightens). */
export const KERNING: Record<string, number> = {
  NE: -10, EG: -40, GE: -10, EN: -10, NT: -20, MI: 0, IN: 0, ND: 0, TM: -20,
  ne: -20, eg: -20, ge: -20, en: -20, nt: -10, mi: 0, in: 0, nd: -10, tm: -10,
};

const f = (value: number) => String(Math.round(value * 100) / 100);

/** Glyph commands into an SVG (y-down) path, placed at dx on a baseline at y 0. */
export function strokePath(cmds: readonly Cmd[], dx: number, sx = 1, dy = 0): string {
  return cmds
    .map((cmd) => {
      if (cmd[0] === "Z") return "Z";
      if (cmd[0] === "A") {
        return `A${f(cmd[1] * sx)} ${f(cmd[2])} ${cmd[3]} ${cmd[4]} ${cmd[5] === 1 ? 0 : 1} ${f(dx + cmd[6] * sx)} ${f(dy - cmd[7])}`;
      }
      return `${cmd[0]}${f(dx + cmd[1] * sx)} ${f(dy - cmd[2])}`;
    })
    .join("");
}

export type PlacedGlyph = {
  ch: string;
  glyph: Glyph;
  dx: number;
  sx: number;
};

export type Layout = {
  glyphs: PlacedGlyph[];
  /** Ink extents including the stroke. */
  x0: number;
  x1: number;
  top: number;
  bottom: number;
  sw: number;
};

export type LayoutOptions = {
  sw: number;
  sx?: number;
  /** Extra advance between glyphs (units on the 1000 em). */
  tracking?: number;
  table?: Record<string, Glyph>;
  wordSpace?: number;
};

export function layoutWord(text: string, options: LayoutOptions): Layout {
  const { sw, sx = 1, tracking = 0, table = { ...LOWER, ...CAPS }, wordSpace = WORD_SPACE } = options;
  const glyphs: PlacedGlyph[] = [];
  let pen = 0;
  let previous = "";
  let top = -Infinity;
  let bottom = Infinity;
  for (const ch of text) {
    if (ch === " ") {
      pen += wordSpace * sx + tracking;
      previous = "";
      continue;
    }
    const glyph = table[ch];
    if (!glyph) throw new Error(`No glyph for "${ch}"`);
    if (glyphs.length > 0) pen += tracking + (KERNING[previous + ch] ?? 0) * sx;
    const sb = (glyph.round ? 0.3 : 0.5) * sw;
    const dx = pen + sb + sw / 2 - glyph.xmin * sx;
    glyphs.push({ ch, glyph, dx, sx });
    pen = dx + glyph.xmax * sx + sw / 2 + sb;
    previous = ch;
    top = Math.max(top, glyph.top + sw / 2);
    bottom = Math.min(bottom, glyph.bottom - sw / 2);
  }
  const first = glyphs[0];
  const last = glyphs[glyphs.length - 1];
  return {
    glyphs,
    x0: first.dx + first.glyph.xmin * sx - sw / 2,
    x1: last.dx + last.glyph.xmax * sx + sw / 2,
    top,
    bottom,
    sw,
  };
}

/** Tittle of the i: centre and radius for a stroke width. */
export function tittle(sw: number): { cy: number; r: number } {
  const r = 0.62 * sw;
  return { cy: X_HEIGHT + sw / 2 + 80 + r, r };
}

/* ---- W-03 stencil caps (stroke 90, butt caps, 45-unit breaks) -------------
 * Coordinates are literal for stroke 90 and a 45 gap: every stroke end that
 * would touch another stroke is pulled back so the ink clears it by 45. */

export const STENCIL_SW = 90;

export const STENCIL: Record<string, Glyph> = {
  N: {
    cmds: [
      M(0, 0), L(0, 700),
      M(126.1, 530.2), L(393.9, 169.7),
      M(520, 0), L(520, 700),
    ],
    xmin: 0,
    xmax: 520,
    round: false,
    top: 655,
    bottom: 45,
  },
  E: {
    cmds: [M(0, 0), L(0, 700), M(90, 655), L(420, 655), M(90, 350), L(360, 350), M(90, 45), L(420, 45)],
    xmin: 0,
    xmax: 375,
    round: false,
    top: 655,
    bottom: 45,
  },
  G: {
    cmds: [
      M(345 + 300 * Math.cos(deg(35)), 350 + 305 * Math.sin(deg(35))),
      A(300, 305, 1, 1, 345 + 300 * Math.cos(deg(-18)), 350 + 305 * Math.sin(deg(-18))),
      M(350, 350), L(560, 350),
    ],
    xmin: 45,
    xmax: 645,
    round: true,
    top: 655,
    bottom: 45,
  },
  T: {
    cmds: [M(0, 655), L(560, 655), M(280, 565), L(280, 0)],
    xmin: 45,
    xmax: 515,
    round: false,
    top: 655,
    bottom: 45,
  },
  M: {
    cmds: [
      M(0, 0), L(0, 700),
      M(123.3, 564.3), L(350, 315), L(576.7, 564.3),
      M(700, 0), L(700, 700),
    ],
    xmin: 0,
    xmax: 700,
    round: false,
    top: 655,
    bottom: 45,
  },
  I: {
    cmds: [M(0, 0), L(0, 700)],
    xmin: 0,
    xmax: 0,
    round: false,
    top: 655,
    bottom: 45,
  },
  D: {
    cmds: [M(0, 0), L(0, 700), M(90, 655), L(200, 655), A(320, 305, 0, 0, 200, 45), L(90, 45)],
    xmin: 0,
    xmax: 520,
    round: true,
    top: 655,
    bottom: 45,
  },
};

/* ---- W-09 dot-matrix caps (5 x 7 bitmaps) ------------------------------ */

export const MATRIX: Record<string, readonly string[]> = {
  N: ["10001", "11001", "10101", "10101", "10011", "10001", "10001"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
};
