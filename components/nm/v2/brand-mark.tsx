import { useId } from "react";
import { ARCO_DOT, ARCO_PATH, ARCO_STROKE } from "@/components/nm/v2/arco";

/*
 * Brand marks.
 *
 * Wordmark (2026-12-01): the lockup is set in the title face (IBM Plex Sans)
 * instead of the original Orbital lettering paths. The type system and the
 * mark now share one voice, which is what the editorial direction asks for;
 * the lettering survives as the source geometry of the symbol and as the
 * lab's opt-in heading experiment.
 *
 * The closing dot is not punctuation: it is the brand's registration dot and
 * it is the only place where the spectrum appears inside the lockup.
 *
 * Symbol: Arco, shared with the exploration gallery.
 */
type BrandMarkProps = {
  variant?: "wordmark" | "symbol";
  className?: string;
  /** Decorative duplicates hide from assistive tech; the primary mark speaks. */
  decorative?: boolean;
};

function Wordmark({ className, decorative }: Omit<BrandMarkProps, "variant">) {
  return (
    <span
      className={["nm2-wordmark", className].filter(Boolean).join(" ")}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "NEGENT MIND"}
      aria-hidden={decorative || undefined}
    >
      NEGENT MIND
      <span className="nm2-wordmark__dot" aria-hidden="true" />
    </span>
  );
}

function SymbolMark() {
  const gradientId = `nm2-symbol-gradient-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <>
      <defs>
        <linearGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          x1={ARCO_DOT.cx - ARCO_DOT.r}
          x2={ARCO_DOT.cx + ARCO_DOT.r}
          y1={ARCO_DOT.cy}
          y2={ARCO_DOT.cy}
        >
          <stop offset="0" className="nm2-brandmark__stop--teal" />
          <stop offset="0.25" className="nm2-brandmark__stop--blue" />
          <stop offset="0.5" className="nm2-brandmark__stop--violet" />
          <stop offset="0.75" className="nm2-brandmark__stop--rose" />
          <stop offset="1" className="nm2-brandmark__stop--amber" />
        </linearGradient>
      </defs>
      <path d={ARCO_PATH} fill="none" stroke="currentColor" strokeWidth={ARCO_STROKE} strokeLinecap="round" strokeLinejoin="round" />
      <circle {...ARCO_DOT} fill={`url(#${gradientId})`} />
    </>
  );
}

export function BrandMark({
  variant = "wordmark",
  className,
  decorative = false,
}: BrandMarkProps) {
  if (variant === "wordmark") {
    return <Wordmark className={className} decorative={decorative} />;
  }
  return (
    <svg
      viewBox="0 0 64 64"
      className={["nm2-brandmark", className].filter(Boolean).join(" ")}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "NEGENT MIND"}
      aria-hidden={decorative || undefined}
      focusable="false"
    >
      <SymbolMark />
    </svg>
  );
}
