import { useEffect, useRef, useState, type RefObject } from "react";

export type Rgb = [number, number, number];

export type BrandColors = {
  silver: string;
  carbon: string;
  muted: string;
  line: string;
  ice: string;
  /** teal, blue, violet, rose, amber */
  spectrum: string[];
  spectrumRgb: Rgb[];
  /** Prism order: amber, rose, violet, blue, teal, ice. */
  bands: string[];
  bandsRgb: Rgb[];
  silverRgb: Rgb;
  fontMono: string;
  fontSans: string;
  fontSerif: string;
};

export function parseColor(value: string): Rgb {
  const v = value.trim();
  if (v.startsWith("#")) {
    const hex = v.length === 4 ? [...v.slice(1)].map((c) => c + c).join("") : v.slice(1);
    const n = Number.parseInt(hex.slice(0, 6), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const parts = v.match(/[\d.]+/g);
  if (parts && parts.length >= 3) {
    return [Number(parts[0]) / 255, Number(parts[1]) / 255, Number(parts[2]) / 255];
  }
  return [1, 1, 1];
}

const toHex = ([r, g, b]: Rgb) =>
  `#${[r, g, b].map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("")}`;

export function readBrandColors(element: Element): BrandColors {
  const style = getComputedStyle(element);
  const read = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;
  const spectrumNames = ["teal", "blue", "violet", "rose", "amber"] as const;
  const spectrumRgb = spectrumNames.map((name) =>
    parseColor(read(`--nm2-spectrum-${name}`, "#ffffff")),
  );
  const iceRgb = parseColor(read("--nm2-spectrum-ice", "#b7cdd7"));
  const bandsRgb: Rgb[] = [spectrumRgb[4], spectrumRgb[3], spectrumRgb[2], spectrumRgb[1], spectrumRgb[0], iceRgb];
  const silver = read("--nm2-text", "#f1f3f5");
  return {
    silver,
    carbon: read("--nm2-bg", "#000000"),
    muted: read("--nm2-muted", "#adb5c0"),
    line: read("--nm2-line", "#343b46"),
    ice: toHex(iceRgb),
    spectrum: spectrumRgb.map(toHex),
    spectrumRgb,
    bands: bandsRgb.map(toHex),
    bandsRgb,
    silverRgb: parseColor(silver),
    fontMono: read("--font-jetbrains-mono", "monospace"),
    fontSans: read("--font-plex-sans", "sans-serif"),
    fontSerif: read("--font-source-serif", "serif"),
  };
}

/** Colour of the spectrum at t in 0..1 (teal → amber), as 0..1 RGB. */
export function spectrumAt(colors: BrandColors, t: number): Rgb {
  const stops = colors.spectrumRgb;
  const x = Math.min(Math.max(t, 0), 1) * (stops.length - 1);
  const i = Math.min(Math.floor(x), stops.length - 2);
  const f = x - i;
  return [
    stops[i][0] + (stops[i + 1][0] - stops[i][0]) * f,
    stops[i][1] + (stops[i + 1][1] - stops[i][1]) * f,
    stops[i][2] + (stops[i + 1][2] - stops[i][2]) * f,
  ];
}

/** Colours read from the CSS tokens once the host is mounted. */
export function useBrandColors(): { ref: RefObject<HTMLDivElement | null>; colors: BrandColors | null } {
  const ref = useRef<HTMLDivElement>(null);
  const [colors, setColors] = useState<BrandColors | null>(null);
  useEffect(() => {
    if (ref.current) setColors(readBrandColors(ref.current));
  }, []);
  return { ref, colors };
}
