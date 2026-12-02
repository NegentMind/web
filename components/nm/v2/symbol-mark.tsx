import { useId } from "react";

/*
 * Code-generated avatar mark — five lockups of the «n.» symbol.
 *
 * The symbol is the company mark for favicons, avatars and social profiles,
 * so every variant is drawn in a 64-unit square and must survive a 16 px
 * render and a circular crop. The geometry is the approved one (stem + r14
 * arch, monoline, round caps, registration dot in the spectrum); a variant
 * changes the plate and the silhouette, never the letter.
 *
 * Pure SVG: no image, no script, no font. `currentColor` is not used for the
 * plate because the plate is the surface, not the ink.
 */

export type SymbolVariant = "plate" | "inverted" | "disc" | "solid" | "seal";

export const SYMBOL_VARIANTS: readonly {
  id: SymbolVariant;
  name: string;
  spec: string;
  note: string;
}[] = [
  {
    id: "plate",
    name: "Placa",
    spec: "Cuadrado carbón · n monoline",
    note: "El mark en producción: favicon, apple-touch-icon y avatar.",
  },
  {
    id: "inverted",
    name: "Invertida",
    spec: "Placa plata · n carbón",
    note: "Máximo contraste en miniatura; aguanta el modo claro y las fotos de fondo.",
  },
  {
    id: "disc",
    name: "Disco",
    spec: "Círculo carbón · n monoline",
    note: "Nativo para X, Instagram y GitHub, que recortan a círculo: evita el doble recorte.",
  },
  {
    id: "solid",
    name: "Sólida",
    spec: "Cuadrado carbón · n maciza",
    note: "Silueta rellena: a 16 px el trazo fino desaparece, la masa no.",
  },
  {
    id: "seal",
    name: "Sello",
    spec: "Círculo · anillo orbital + nodo",
    note: "El mark con el anillo del laboratorio. Más rico, menos legible por debajo de 24 px.",
  },
];

const CARBON = "#070809";
const SILVER = "#F1F3F5";

export function SymbolMark({
  variant = "plate",
  className,
  decorative = false,
}: {
  variant?: SymbolVariant;
  className?: string;
  decorative?: boolean;
}) {
  const gradientId = `nm2-sym-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const round = variant === "disc" || variant === "seal";
  const inverted = variant === "inverted";
  const plate = inverted ? SILVER : CARBON;
  const ink = inverted ? CARBON : SILVER;

  return (
    <svg
      viewBox="0 0 64 64"
      className={["nm2-symbol", `nm2-symbol--${variant}`, className]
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
          x1={44}
          x2={56}
          y1={54}
          y2={54}
        >
          <stop offset="0" className="nm2-brandmark__stop--teal" />
          <stop offset="0.25" className="nm2-brandmark__stop--blue" />
          <stop offset="0.5" className="nm2-brandmark__stop--violet" />
          <stop offset="0.75" className="nm2-brandmark__stop--rose" />
          <stop offset="1" className="nm2-brandmark__stop--amber" />
        </linearGradient>
      </defs>

      {round ? (
        <circle cx={32} cy={32} r={32} fill={plate} />
      ) : (
        <rect width={64} height={64} rx={15.4} fill={plate} />
      )}
      <rect
        x={0.5}
        y={0.5}
        width={63}
        height={63}
        rx={round ? 31.5 : 14.9}
        fill="none"
        stroke={inverted ? CARBON : SILVER}
        strokeOpacity={inverted ? 0.12 : 0.07}
      />

      {variant === "seal" && (
        <g className="nm2-symbol__ring">
          <circle cx={32} cy={32} r={27} fill="none" stroke={ink} strokeOpacity={0.32} strokeWidth={1.1} />
          <circle cx={32} cy={9} r={1.9} fill={`url(#${gradientId})`} />
        </g>
      )}

      <g
        transform={
          variant === "seal" ? "translate(32 33.5) scale(0.72) translate(-32 -34)" : undefined
        }
      >
        {variant === "solid" ? (
          /* Filled silhouette. The counter needs a real arch (r20 outer,
             r10 inner): with a tight inner radius the mark reads as a
             solid block with a slit, which is the bug this replaced. */
          <path
            d="M8,56 V28 A20,20 0 0 1 48,28 V56 H38 V28 A10,10 0 0 0 18,28 V56 Z"
            fill={ink}
          />
        ) : (
          <g fill="none" stroke={ink} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round">
            <path d="M14,54 V14" />
            <path d="M14,28 A14,14 0 0 1 42,28 V54" />
          </g>
        )}
        <circle
          cx={variant === "solid" ? 54 : 52}
          cy={variant === "solid" ? 56 : 54}
          r={variant === "solid" ? 3.6 : 4}
          fill={`url(#${gradientId})`}
        />
      </g>
    </svg>
  );
}
