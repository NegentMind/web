import {
  FONT_FAMILIES,
  SPECTRUM_HEX,
  SPECTRUM_STOPS,
  gradientRange,
  n2,
  type Paint,
  type Prim,
  type Scene,
} from "./scene";

export type ExportOptions = {
  ink: string;
  ground: string;
  background?: string;
  mono?: boolean;
};

const FONT_STACKS = {
  sans: `'${FONT_FAMILIES.sans}', sans-serif`,
  serif: `'${FONT_FAMILIES.serif}', serif`,
  mono: `'${FONT_FAMILIES.mono}', monospace`,
} as const;

export function sceneToSvg(scene: Scene, options: ExportOptions): string {
  const gradients = new Map<string, string>();

  const gradientFor = (range: [number, number]) => {
    const key = `${n2(range[0])}:${n2(range[1])}`;
    let id = gradients.get(key);
    if (!id) {
      id = `${scene.id}-g${gradients.size}`;
      gradients.set(key, id);
    }
    return id;
  };

  const paint = (value: Paint | undefined, prim: Prim): string => {
    if (!value) return "none";
    if (value === "ink") return options.ink;
    if (value === "ground") return options.ground;
    if (options.mono) return options.ink;
    const range = gradientRange(prim);
    return range ? `url(#${gradientFor(range)})` : SPECTRUM_HEX.violet;
  };

  const opacityAttr = (value: number | undefined) =>
    value !== undefined ? ` opacity="${value}"` : "";

  const render = (prim: Prim): string => {
    switch (prim.k) {
      case "g":
        return `<g transform="${prim.transform}">${prim.prims.map(render).join("")}</g>`;
      case "path": {
        const stroke = prim.stroke
          ? ` stroke="${paint(prim.stroke, prim)}" stroke-width="${n2(prim.sw ?? 1)}" stroke-linecap="${prim.cap ?? "round"}" stroke-linejoin="${prim.join ?? "round"}"`
          : "";
        return `<path d="${prim.d}" fill="${paint(prim.fill, prim)}"${stroke}${opacityAttr(prim.opacity)}/>`;
      }
      case "circle": {
        const stroke = prim.stroke
          ? ` stroke="${paint(prim.stroke, prim)}" stroke-width="${n2(prim.sw ?? 1)}"`
          : "";
        return `<circle cx="${n2(prim.cx)}" cy="${n2(prim.cy)}" r="${n2(prim.r)}" fill="${paint(prim.fill, prim)}"${stroke}${opacityAttr(prim.opacity)}/>`;
      }
      case "rect": {
        const stroke = prim.stroke
          ? ` stroke="${paint(prim.stroke, prim)}" stroke-width="${n2(prim.sw ?? 1)}" stroke-linejoin="round"`
          : "";
        const rx = prim.rx ? ` rx="${n2(prim.rx)}"` : "";
        return `<rect x="${n2(prim.x)}" y="${n2(prim.y)}" width="${n2(prim.w)}" height="${n2(prim.h)}"${rx} fill="${paint(prim.fill, prim)}"${stroke}${opacityAttr(prim.opacity)}/>`;
      }
      case "text": {
        const xs = prim.xs ? ` x="${prim.xs.map(n2).join(" ")}"` : ` x="${n2(prim.x)}"`;
        const ls = prim.ls ? ` letter-spacing="${n2(prim.ls)}"` : "";
        const anchor = prim.anchor ? ` text-anchor="${prim.anchor}"` : "";
        return `<text${xs} y="${n2(prim.y)}" font-family="${FONT_STACKS[prim.font]}" font-size="${n2(prim.size)}" font-weight="${prim.weight}"${ls}${anchor} fill="${paint(prim.fill, prim)}"${opacityAttr(prim.opacity)}>${prim.s}</text>`;
      }
      case "textpath":
        return `<defs><path id="${scene.id}-${prim.id}" d="${prim.d}"/></defs><text font-family="${FONT_STACKS[prim.font]}" font-size="${n2(prim.size)}" font-weight="${prim.weight}" letter-spacing="${n2(prim.ls)}" fill="${paint(prim.fill, prim)}"><textPath href="#${scene.id}-${prim.id}">${prim.s}</textPath></text>`;
    }
  };

  const body = scene.prims.map(render).join("\n  ");
  const defs = [...gradients.entries()]
    .map(([key, id]) => {
      const [x1, x2] = key.split(":");
      const stops = SPECTRUM_STOPS.map(
        ([name, offset]) => `<stop offset="${offset}" stop-color="${SPECTRUM_HEX[name]}"/>`,
      ).join("");
      return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" x2="${x2}" y1="0" y2="0">${stops}</linearGradient>`;
    })
    .join("");
  const [vx, vy, vw, vh] = scene.viewBox;
  const background = options.background
    ? `<rect x="${n2(vx)}" y="${n2(vy)}" width="${n2(vw)}" height="${n2(vh)}" fill="${options.background}"/>\n  `
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n2(vx)} ${n2(vy)} ${n2(vw)} ${n2(vh)}" width="${n2(vw)}" height="${n2(vh)}" role="img" aria-labelledby="t"><title id="t">${scene.title}</title>${defs ? `<defs>${defs}</defs>` : ""}\n  ${background}${body}\n</svg>\n`;
}
