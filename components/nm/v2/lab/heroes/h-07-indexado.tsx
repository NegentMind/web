"use client";

import { SurfaceHost, type Surface, type SurfaceContext } from "@/components/nm/v2/lab/heroes/surface-host";

const TOKENS = ["ctx", "∂", "emb", "⟨⟩", "sess", "λ", "#a3", "σ", "tok", "Δ", "fn", "ref"];
const ROWS = 8;
const COLS = 4;
const COUNT = 40;
const THRESHOLD = 0.44;
const SEED_ROWS = 3;
const STILL_ROWS = 6;
const HOLD_SECONDS = 1.6;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

type Token = {
  text: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  state: "drift" | "indexing" | "placed";
  row: Row | null;
  col: number;
  fromX: number;
  fromY: number;
  progress: number;
  alpha: number;
};

type Row = {
  seq: number;
  cells: (Token | null)[];
  removing: boolean;
  fade: number;
};

function createIndexSurface({ host, colors }: SurfaceContext): Surface {
  const canvas = document.createElement("canvas");
  canvas.className = "xp-canvas";
  host.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const random = rng(11);
  const tokens: Token[] = [];
  let rows: Row[] = [];
  let seq = 0;
  let slide = 0;
  let hold = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let pointerX = -1;
  let pointerY = -1;
  let seeded = false;

  const table = () => {
    const left = width * 0.52;
    const right = width * 0.94;
    const top = height * 0.1;
    const bottom = height * 0.9;
    return { left, right, top, bottom, rowH: (bottom - top) / ROWS, colW: (right - left - 28) / COLS };
  };

  const cellCenter = (rowIndex: number, col: number): [number, number] => {
    const t = table();
    return [t.left + col * t.colW + t.colW / 2, t.top + (rowIndex + slide) * t.rowH + t.rowH / 2];
  };

  const newRow = (): Row => ({ seq: seq++, cells: new Array<Token | null>(COLS).fill(null), removing: false, fade: 1 });

  const rowComplete = (row: Row) => row.cells.every((cell) => cell !== null && cell.state === "placed");

  const spawn = (token: Token, fresh: boolean) => {
    token.state = "drift";
    token.row = null;
    token.col = -1;
    token.text = TOKENS[Math.floor(random() * TOKENS.length)];
    token.x = fresh ? random() * width * THRESHOLD : width * 0.03 + random() * width * 0.08;
    token.y = height * 0.08 + random() * height * 0.84;
    const speed = 26 + random() * 30;
    token.vx = 14 + random() * speed * 0.8;
    token.vy = (random() - 0.5) * speed * 2;
    token.alpha = fresh ? 0.6 : 0;
  };

  for (let i = 0; i < COUNT; i += 1) {
    tokens.push({
      text: TOKENS[i % TOKENS.length], x: 0, y: 0, vx: 0, vy: 0,
      state: "drift", row: null, col: -1, fromX: 0, fromY: 0, progress: 0, alpha: 0.6,
    });
  }

  const seed = (count: number) => {
    rows = [];
    slide = 0;
    hold = 0;
    let t = 0;
    for (let r = 0; r < count; r += 1) {
      const row = newRow();
      for (let c = 0; c < COLS; c += 1) {
        const token = tokens[t];
        t += 1;
        token.state = "placed";
        token.row = row;
        token.col = c;
        token.alpha = 1;
        row.cells[c] = token;
        [token.x, token.y] = cellCenter(r, c);
      }
      rows.push(row);
    }
    for (; t < COUNT; t += 1) spawn(tokens[t], true);
    seeded = true;
  };

  const claim = (token: Token): boolean => {
    let row = rows.find((candidate) => !candidate.removing && candidate.cells.includes(null));
    if (!row) {
      if (rows.length >= ROWS) return false;
      row = newRow();
      rows.push(row);
    }
    const col = row.cells.indexOf(null);
    row.cells[col] = token;
    token.row = row;
    token.col = col;
    token.state = "indexing";
    token.fromX = token.x;
    token.fromY = token.y;
    token.progress = 0;
    return true;
  };

  const hoveredRow = (): number => {
    const t = table();
    if (pointerX < t.left || pointerX > t.right || pointerY < t.top || pointerY > t.bottom) return -1;
    const index = Math.floor((pointerY - t.top) / t.rowH - slide);
    return index >= 0 && index < rows.length ? index : -1;
  };

  const rgb = (c: [number, number, number]) =>
    `rgb(${(c[0] * 255) | 0},${(c[1] * 255) | 0},${(c[2] * 255) | 0})`;

  const draw = () => {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const t = table();
    ctx.font = `400 ${Math.max(11, Math.min(16, width / 62))}px ${colors.fontMono}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const hover = hoveredRow();

    ctx.strokeStyle = colors.line;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.moveTo(width * THRESHOLD, height * 0.06);
    ctx.lineTo(width * THRESHOLD, height * 0.94);
    ctx.stroke();
    ctx.setLineDash([]);

    rows.forEach((row, i) => {
      const y = t.top + (i + slide) * t.rowH;
      const alpha = row.removing ? row.fade : 1;
      ctx.globalAlpha = 0.55 * alpha;
      ctx.beginPath();
      ctx.moveTo(t.left, Math.round(y) + 0.5);
      ctx.lineTo(t.right, Math.round(y) + 0.5);
      ctx.stroke();
      if (i === rows.length - 1) {
        ctx.beginPath();
        ctx.moveTo(t.left, Math.round(y + t.rowH) + 0.5);
        ctx.lineTo(t.right, Math.round(y + t.rowH) + 0.5);
        ctx.stroke();
      }
      if (i === hover) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "rgba(241,243,245,0.07)";
        ctx.fillRect(t.left, y, t.right - t.left, t.rowH);
      }
      if (rowComplete(row)) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = rgb(colors.bandsRgb[row.seq % colors.bandsRgb.length]);
        ctx.beginPath();
        ctx.arc(t.right - 12, y + t.rowH / 2, i === hover ? 6 : 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    ctx.fillStyle = colors.silver;
    for (const token of tokens) {
      const placed = token.state === "placed" && token.row;
      const rowIndex = token.row ? rows.indexOf(token.row) : -1;
      const fade = placed && token.row?.removing ? token.row.fade : 1;
      ctx.globalAlpha =
        (rowIndex === hover && placed ? 1 : token.state === "drift" ? token.alpha : token.alpha * 0.92) * fade;
      ctx.fillText(token.text, token.x, token.y);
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
      if (!seeded) seed(SEED_ROWS);
    },
    frame(_time, dt) {
      if (slide > 0) slide = Math.max(0, slide - dt / 0.45);
      for (const token of tokens) {
        if (token.state === "drift") {
          token.alpha = Math.min(0.6, token.alpha + dt);
          token.vx = Math.max(10, Math.min(70, token.vx + (random() - 0.5) * 90 * dt));
          token.vy = Math.max(-45, Math.min(45, token.vy + (random() - 0.5) * 120 * dt));
          token.x += token.vx * dt;
          token.y += token.vy * dt;
          if (token.y < height * 0.06 || token.y > height * 0.94) token.vy *= -1;
          if (token.x > width * THRESHOLD && !claim(token)) {
            token.x = width * THRESHOLD;
            token.vx = -Math.abs(token.vx);
          }
        } else if (token.row) {
          const [cx, cy] = cellCenter(rows.indexOf(token.row), token.col);
          if (token.state === "indexing") {
            token.progress = Math.min(1, token.progress + dt / 0.9);
            const e = 1 - (1 - token.progress) ** 3;
            token.x = token.fromX + (cx - token.fromX) * e;
            token.y = token.fromY + (cy - token.fromY) * e;
            token.alpha = 0.6 + 0.4 * e;
            if (token.progress >= 1) token.state = "placed";
          } else {
            token.x = cx;
            token.y = cy;
          }
        }
      }

      const removing = rows.find((row) => row.removing);
      if (removing) {
        removing.fade -= dt / 0.5;
        if (removing.fade <= 0) {
          removing.cells.forEach((token) => token && spawn(token, false));
          rows = rows.filter((row) => row !== removing);
          slide = 1;
          hold = 0;
        }
      } else if (rows.length >= ROWS && rows.every(rowComplete)) {
        hold += dt;
        if (hold > HOLD_SECONDS) rows[0].removing = true;
      }
      draw();
    },
    still() {
      seed(STILL_ROWS);
      draw();
    },
    pointer(x, y, inside) {
      pointerX = inside ? x : -1;
      pointerY = inside ? y : -1;
      if (inside) draw();
    },
    dispose() {
      canvas.remove();
    },
  };
}

export function H07Indexado() {
  return <SurfaceHost create={createIndexSurface} />;
}
