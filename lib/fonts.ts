import localFont from "next/font/local";

/*
 * v2 (Orbital) fonts. Unique variable names so both systems can coexist;
 * app/orbital.css aliases them into its own @theme.
 *
 * All faces are self-hosted. `next/font/google` downloads the CSS and the
 * woff2 files from Google at BUILD time, which made the build depend on a live
 * third-party fetch: a truncated or degraded response failed it with
 * `Cannot read properties of null (reading '1')` inside the font loader, and
 * CI would break at random. The three families are variable fonts, so one
 * latin-subset woff2 per family covers every weight the site uses.
 *
 * Trade-off: `next/font/local` does not generate the size-adjusted fallback
 * that the Google loader computes. With `display: "optional"` the face only
 * applies inside the block window, and it is now served from the same origin
 * and preloaded, so the fallback is a cold-start path rather than the norm.
 */

export const heading = localFont({
  src: "../public/fonts/outfit-latin.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-outfit",
  // "optional" kills the post-paint swap that caused a 0.886 CLS shift on a
  // long text block: the face applies only inside the block window (or from
  // cache), otherwise the metric-matched fallback stays. Trade-off — a very
  // slow first visit may render fallback instead of the brand face.
  display: "optional",
  fallback: ["system-ui", "arial", "sans-serif"],
});

export const body = localFont({
  src: "../public/fonts/dm-sans-latin.woff2",
  weight: "100 1000",
  style: "normal",
  variable: "--font-dm-sans",
  display: "optional",
  fallback: ["system-ui", "arial", "sans-serif"],
});

export const code = localFont({
  src: "../public/fonts/jetbrains-mono-latin.woff2",
  weight: "400 800",
  style: "normal",
  variable: "--font-jetbrains-mono",
  display: "optional",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});

/*
 * Orbital Display — the real lettering face, compiled from
 * brand/orbital/font/glyphs (build 0.4.1). Display-only coverage:
 * A–Z, a–z, its punctuation set and the Spanish diacritics — no digits.
 * Missing glyphs fall through to Outfit via the CSS family stack.
 */
export const orbitalDisplay = localFont({
  src: "../public/fonts/orbital-display.woff2",
  variable: "--font-orbital-display",
  weight: "400",
  fallback: ["Outfit", "sans-serif"],
});

export const fontVarsV2 = `${orbitalDisplay.variable} ${heading.variable} ${body.variable} ${code.variable}`;
