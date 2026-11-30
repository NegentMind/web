import { useId } from "react";

/*
 * Orbital lettering — original vector geometry approved in
 * brand/specimens/verdigris-copper.html (frozen). Not a font: never set
 * font-family on this artwork, and never substitute a text rendering.
 * The compact symbol is the geometric «n.» approved in
 * os/brand/x/avatar-n.svg (frozen); the wordmark remains unchanged.
 */
type BrandMarkProps = {
  variant?: "wordmark" | "symbol";
  className?: string;
  /** Decorative duplicates hide from assistive tech; the primary mark speaks. */
  decorative?: boolean;
};

const WORDMARK = (
  <g fill="none" stroke="currentColor" strokeWidth={13} strokeLinejoin="bevel">
    <path d="M12,96 V16 L56,96 V16" />
    <path transform="translate(80,0)" d="M52,16 H12 V96 H52 M12,56 H44" />
    <path transform="translate(154,0)" d="M68,34 A30,30 0 1 0 74,56 H46" />
    <path transform="translate(248,0)" d="M52,16 H12 V96 H52 M12,56 H44" />
    <path transform="translate(322,0)" d="M12,96 V16 L56,96 V16" />
    <path transform="translate(402,0)" d="M6,16 H58 M32,16 V96" />
    <path transform="translate(506,0)" d="M12,96 V16 L40,62 L68,16 V96" />
    <path transform="translate(596,0)" d="M18,16 V96" />
    <path transform="translate(642,0)" d="M12,96 V16 L56,96 V16" />
    <path transform="translate(722,0)" d="M12,16 V96 H38 A40,40 0 0 0 38,16 H12 Z" />
    <circle cx={822} cy={92} r={6} stroke="none" fill="currentColor" />
  </g>
);

function SymbolMark() {
  const gradientId = `nm2-symbol-gradient-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <>
      <defs>
        <linearGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          x1={261}
          x2={315}
          y1={283}
          y2={283}
        >
          <stop offset="0" className="nm2-brandmark__stop--teal" />
          <stop offset="0.25" className="nm2-brandmark__stop--blue" />
          <stop offset="0.5" className="nm2-brandmark__stop--violet" />
          <stop offset="0.75" className="nm2-brandmark__stop--rose" />
          <stop offset="1" className="nm2-brandmark__stop--amber" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth={46} strokeLinecap="round" strokeLinejoin="round">
        <path d="M110,283 L110,113" />
        <path d="M110,173 A60,60 0 0 1 230,173 L230,283" />
      </g>
      <circle cx={288} cy={283} r={26.5} fill={`url(#${gradientId})`} />
    </>
  );
}

export function BrandMark({
  variant = "wordmark",
  className,
  decorative = false,
}: BrandMarkProps) {
  const isWordmark = variant === "wordmark";
  return (
    <svg
      viewBox={isWordmark ? "0 0 836 120" : "84 87 234 226"}
      className={["nm2-brandmark", className].filter(Boolean).join(" ")}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "NEGENT MIND"}
      aria-hidden={decorative || undefined}
      focusable="false"
    >
      {isWordmark ? WORDMARK : <SymbolMark />}
    </svg>
  );
}
