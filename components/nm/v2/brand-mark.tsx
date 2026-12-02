import { useId } from "react";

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
 * Symbol «n.»: original vector geometry approved in os/brand/x/avatar-n.svg
 * (frozen). Never replace it with type.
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
  if (variant === "wordmark") {
    return <Wordmark className={className} decorative={decorative} />;
  }
  return (
    <svg
      viewBox="84 87 234 226"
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
