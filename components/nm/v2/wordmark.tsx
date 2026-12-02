import { useId } from "react";

/*
 * Code-generated wordmark.
 *
 * One grammar, five voices. The glyph table below is the approved Orbital
 * centreline geometry (N, E, G, T, M, I, D — the seven letters the lockup
 * needs), laid out by `layoutWordmark()` from per-letter optical advances.
 * A variant is a parameter set, not a redraw: stroke width, join and cap
 * style, tracking and registration-dot radius.
 *
 * Why code instead of type: the lockup is the one place where the brand's
 * own skeleton matters. Setting it in a text face made the mark a hostage
 * of whatever type system the page used; here it keeps its own geometry and
 * can still be tuned to sit next to the page's type (bevelled and tight for
 * the grotesque, round-capped and heavier to match the «n.» symbol).
 *
 * Everything is inline SVG: no image, no WebGL, no video. Remotion and
 * HyperFrames produce motion assets, not the site's mark.
 */

export type WordmarkVariant =
  | "orbital"
  | "rounded"
  | "heavy"
  | "fine"
  | "structural";

type Glyph = {
  /** Centreline path in the 120-unit box (baseline 96, cap 16). */
  d: string;
  /** Distance from this letter's origin to the next one, in the same units. */
  advance: number;
  /** Rightmost inked x of the path, used to close the lockup. */
  right: number;
};

const GLYPHS: Record<string, Glyph> = {
  N: { d: "M12,96 V16 L56,96 V16", advance: 80, right: 56 },
  E: { d: "M52,16 H12 V96 H52 M12,56 H44", advance: 74, right: 52 },
  G: { d: "M68,34 A30,30 0 1 0 74,56 H46", advance: 94, right: 74 },
  T: { d: "M6,16 H58 M32,16 V96", advance: 46, right: 58 },
  M: { d: "M12,96 V16 L40,62 L68,16 V96", advance: 90, right: 68 },
  I: { d: "M18,16 V96", advance: 46, right: 18 },
  D: { d: "M12,16 V96 H38 A40,40 0 0 0 38,16 H12 Z", advance: 80, right: 78 },
};

const SEQUENCE = ["N", "E", "G", "E", "N", "T", " ", "M", "I", "N", "D"] as const;

/** Word space between T and M, in the same units as the advances. */
const SPACE = 58;
/** Gap between the last letter and the registration dot. */
const DOT_GAP = 16;
/** Baseline y of the dot (the same y the original lockup used). */
const DOT_Y = 92;

type WordmarkConfig = {
  stroke: number;
  join: "bevel" | "round" | "miter";
  cap: "butt" | "round" | "square";
  /** Multiplier on every optical advance. 1 = the approved spacing. */
  tracking: number;
  dot: number;
};

export const WORDMARK_VARIANTS: Record<WordmarkVariant, WordmarkConfig> = {
  /** The approved lettering: stroke 13, bevelled joins, butt caps. */
  orbital: { stroke: 13, join: "bevel", cap: "butt", tracking: 1, dot: 6 },
  /** Same skeleton, round caps and joins: reads as the «n.» symbol's family. */
  rounded: { stroke: 15, join: "round", cap: "round", tracking: 1, dot: 6 },
  /** Heavy monoline: the ceiling before the counters start closing. */
  heavy: { stroke: 19, join: "round", cap: "round", tracking: 1.02, dot: 7 },
  /** Editorial weight: fine line, opened spacing. */
  fine: { stroke: 8, join: "round", cap: "round", tracking: 1.08, dot: 5 },
  /** Grotesque match: sharp joins, butt caps, tighter cadence. */
  structural: { stroke: 12, join: "miter", cap: "butt", tracking: 0.97, dot: 6 },
};

export const WORDMARK_VARIANT_IDS = Object.keys(
  WORDMARK_VARIANTS,
) as WordmarkVariant[];

function layoutWordmark(tracking: number) {
  const placed: { d: string; x: number }[] = [];
  let cursor = 0;

  SEQUENCE.forEach((letter, index) => {
    if (letter === " ") {
      cursor += SPACE * tracking;
      return;
    }
    const glyph = GLYPHS[letter];
    placed.push({ d: glyph.d, x: cursor });
    // The final letter closes the lockup with its own ink, not an advance.
    if (index < SEQUENCE.length - 1) cursor += glyph.advance * tracking;
  });

  const last = GLYPHS[SEQUENCE[SEQUENCE.length - 1]];
  const lastX = placed[placed.length - 1].x;
  const dotX = lastX + last.right + DOT_GAP;

  return { placed, dotX, width: dotX + 12 };
}

export function Wordmark({
  variant = "orbital",
  className,
  decorative = false,
}: {
  variant?: WordmarkVariant;
  className?: string;
  decorative?: boolean;
}) {
  const config = WORDMARK_VARIANTS[variant];
  const { placed, dotX, width } = layoutWordmark(config.tracking);
  const gradientId = `nm2-wm-dot-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <svg
      viewBox={`0 0 ${width} 120`}
      className={["nm2-brandmark", "nm2-wordmark-svg", className]
        .filter(Boolean)
        .join(" ")}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "NEGENT MIND"}
      aria-hidden={decorative || undefined}
      focusable="false"
    >
      <defs>
        <linearGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          x1={dotX - 7}
          x2={dotX + 7}
          y1={DOT_Y}
          y2={DOT_Y}
        >
          <stop offset="0" className="nm2-brandmark__stop--teal" />
          <stop offset="0.25" className="nm2-brandmark__stop--blue" />
          <stop offset="0.5" className="nm2-brandmark__stop--violet" />
          <stop offset="0.75" className="nm2-brandmark__stop--rose" />
          <stop offset="1" className="nm2-brandmark__stop--amber" />
        </linearGradient>
      </defs>
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth={config.stroke}
        strokeLinejoin={config.join}
        strokeLinecap={config.cap}
      >
        {placed.map((path) => (
          <path key={`${path.x}-${path.d}`} d={path.d} transform={`translate(${path.x},0)`} />
        ))}
      </g>
      <circle cx={dotX} cy={DOT_Y} r={config.dot} fill={`url(#${gradientId})`} />
    </svg>
  );
}
