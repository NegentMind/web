import localFont from "next/font/local";

/*
 * v2 (Orbital) fonts. Unique variable names so both systems can coexist;
 * app/orbital.css aliases them into its own @theme.
 *
 * Three families, three registers (decided 2026-12-01):
 *   serif = argument, sans = structure, mono = measurement.
 *
 * All faces are self-hosted. `next/font/google` downloads the CSS and the
 * woff2 files from Google at BUILD time, which made the build depend on a live
 * third-party fetch: a truncated or degraded response failed it with
 * `Cannot read properties of null (reading '1')` inside the font loader, and
 * CI would break at random.
 *
 * Trade-off: `next/font/local` does not generate the size-adjusted fallback
 * that the Google loader computes. With `display: "optional"` the face only
 * applies inside the block window, and it is now served from the same origin
 * and preloaded, so the fallback is a cold-start path rather than the norm.
 */

/** IBM Plex Sans — headings, interface, the wordmark. Humanist grotesque. */
export const sans = localFont({
  src: "../public/fonts/ibm-plex-sans-latin.woff2",
  weight: "100 700",
  style: "normal",
  variable: "--font-plex-sans",
  display: "optional",
  fallback: ["system-ui", "arial", "sans-serif"],
});

/**
 * Source Serif 4 — running prose: body, ledes, descriptions, FAQ.
 * Two instances (400/600) instead of the variable file: the variable costs
 * 122 KB, the pair 100 KB, and the serif only ever sets text, never display.
 */
export const body = localFont({
  src: [
    {
      path: "../public/fonts/source-serif-4-latin-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/source-serif-4-latin-600.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-source-serif",
  display: "optional",
  fallback: ["Georgia", "Times New Roman", "serif"],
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
 * Orbital Display — the original lettering face, compiled from
 * brand/orbital/font/glyphs (build 0.4.1). Display-only coverage:
 * A–Z, a–z, its punctuation set and the Spanish diacritics — no digits.
 * Since 2026-12-01 it is a lab experiment (headings opt-in) and the source
 * geometry for the SVG symbol; the shipped wordmark is set in Plex Sans.
 */
export const orbitalDisplay = localFont({
  src: "../public/fonts/orbital-display.woff2",
  variable: "--font-orbital-display",
  weight: "400",
  fallback: ["IBM Plex Sans", "sans-serif"],
});

export const fontVarsV2 = `${orbitalDisplay.variable} ${sans.variable} ${body.variable} ${code.variable}`;
