import localFont from "next/font/local";
import { DM_Sans, JetBrains_Mono, Outfit } from "next/font/google";

/*
 * v2 (Orbital) fonts. Unique variable names so both systems can coexist;
 * app/orbital.css aliases them into its own @theme.
 */
export const heading = Outfit({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-outfit",
  // "optional" kills the post-paint swap that caused a 0.886 CLS shift on a
  // long text block: the face applies only inside the block window (or from
  // cache), otherwise the metric-matched fallback stays. Trade-off — a very
  // slow first visit may render fallback instead of the brand face.
  display: "optional",
});

export const body = DM_Sans({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "optional",
});

export const code = JetBrains_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "optional",
});

/*
 * Orbital Display — the real lettering face, compiled from
 * brand/orbital/font/glyphs (build 0.3). Display-only coverage:
 * A–Z, a–z and its punctuation set — no accents, no digits. Missing
 * glyphs fall through to Outfit via the CSS family stack.
 * `components/nm/v2/orbital-glyphs` stays as the SVG fallback/library.
 */
export const orbitalDisplay = localFont({
  src: "../public/fonts/orbital-display.woff2",
  variable: "--font-orbital-display",
  weight: "400",
  fallback: ["Outfit", "sans-serif"],
});

export const fontVarsV2 = `${orbitalDisplay.variable} ${heading.variable} ${body.variable} ${code.variable}`;
