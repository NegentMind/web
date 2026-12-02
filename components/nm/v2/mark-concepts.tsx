import { useId } from "react";

/*
 * Five candidate marks for the company avatar.
 *
 * Each one is a different idea about what the brand is, not a restyle of the
 * «n.»: order out of noise (negentropy), part-and-whole (holon), the orbit
 * that names the identity, the signal extracted from noise, and the strata
 * a memory store is made of. The «n.» stays as the incumbent.
 *
 * All are drawn in a 64-unit square on the carbon plate, so they can be
 * compared at the sizes an avatar actually renders at (128 → 16 px) and
 * survive the circular crop every social platform applies.
 */

export type ConceptId = "lattice" | "holon" | "orbit" | "signal" | "strata";

export const MARK_CONCEPTS: readonly {
  id: ConceptId;
  name: string;
  idea: string;
  note: string;
}[] = [
  {
    id: "lattice",
    name: "Retícula",
    idea: "Negentropía: el orden que emerge del ruido",
    note: "Cinco columnas de puntos: las de la izquierda dispersas, las de la derecha ya alineadas.",
  },
  {
    id: "holon",
    name: "Holón",
    idea: "Todo y parte a la vez (Koestler, 1967)",
    note: "Dos cuadrados que se solapan: cada producto es autónomo y a la vez parte del sistema.",
  },
  {
    id: "orbit",
    name: "Órbita",
    idea: "El nombre: lo que gira alrededor del modelo",
    note: "Núcleo espectral con dos órbitas cruzadas: la infraestructura que rodea al modelo.",
  },
  {
    id: "signal",
    name: "Señal",
    idea: "Del ruido a la señal",
    note: "Una traza que arranca como ruido y termina recta, con el punto de registro al final.",
  },
  {
    id: "strata",
    name: "Estratos",
    idea: "Memoria por capas",
    note: "Tres bandas desplazadas: los niveles que un almacén de memoria apila y compacta.",
  },
];

const CARBON = "#070809";
const SILVER = "#F1F3F5";

function SpectrumDot({
  id,
  cx,
  cy,
  r,
}: {
  id: string;
  cx: number;
  cy: number;
  r: number;
}) {
  return <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />;
}

/** Scattered → aligned. Deterministic jitter so SSR and client agree. */
const LATTICE = [
  // [column, row, dx, dy, r]
  [0, 0, -3, 2, 1.4], [0, 1, 2, -3, 1.6], [0, 2, -2, 3, 1.5], [0, 3, 3, 1, 1.4], [0, 4, -1, -2, 1.6],
  [1, 0, 2, 1, 1.7], [1, 1, -2, -2, 1.9], [1, 2, 1, 2, 1.8], [1, 3, -1, 1, 1.7], [1, 4, 2, -1, 1.9],
  [2, 0, 0, 0, 2.2], [2, 1, 0, 0, 2.4], [2, 2, 0, 0, 2.3], [2, 3, 0, 0, 2.2], [2, 4, 0, 0, 2.4],
  [3, 0, 0, 0, 2.8], [3, 1, 0, 0, 3.0], [3, 2, 0, 0, 2.9], [3, 3, 0, 0, 2.8], [3, 4, 0, 0, 3.0],
  [4, 0, 0, 0, 3.4], [4, 1, 0, 0, 3.6], [4, 2, 0, 0, 3.5], [4, 3, 0, 0, 3.4], [4, 4, 0, 0, 3.6],
] as const;

export function ConceptMark({
  concept,
  className,
  decorative = false,
}: {
  concept: ConceptId;
  className?: string;
  decorative?: boolean;
}) {
  const gradientId = `nm2-mark-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <svg
      viewBox="0 0 64 64"
      className={["nm2-symbol", `nm2-concept nm2-concept--${concept}`, className]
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
          x1={20}
          x2={52}
          y1={44}
          y2={20}
        >
          <stop offset="0" className="nm2-brandmark__stop--teal" />
          <stop offset="0.25" className="nm2-brandmark__stop--blue" />
          <stop offset="0.5" className="nm2-brandmark__stop--violet" />
          <stop offset="0.75" className="nm2-brandmark__stop--rose" />
          <stop offset="1" className="nm2-brandmark__stop--amber" />
        </linearGradient>
      </defs>

      <rect width={64} height={64} rx={15.4} fill={CARBON} />
      <rect
        x={0.5}
        y={0.5}
        width={63}
        height={63}
        rx={14.9}
        fill="none"
        stroke={SILVER}
        strokeOpacity={0.07}
      />

      {concept === "lattice" && (
        <g fill={SILVER}>
          {LATTICE.map(([col, row, dx, dy, r]) => (
            <circle
              key={`${col}-${row}`}
              cx={12 + col * 10 + dx}
              cy={12 + row * 10 + dy}
              r={r}
              fillOpacity={0.45 + col * 0.1375}
            />
          ))}
        </g>
      )}

      {concept === "holon" && (
        <g>
          <rect x={10} y={10} width={26} height={26} rx={5} fill={SILVER} fillOpacity={0.92} />
          <rect
            x={28}
            y={28}
            width={26}
            height={26}
            rx={5}
            fill="none"
            stroke={SILVER}
            strokeWidth={2.6}
          />
          <circle cx={41} cy={41} r={3.4} fill={`url(#${gradientId})`} />
        </g>
      )}

      {concept === "orbit" && (
        <g fill="none" stroke={SILVER} strokeWidth={2.2}>
          <ellipse cx={32} cy={32} rx={23} ry={9} transform="rotate(-24 32 32)" strokeOpacity={0.75} />
          <ellipse cx={32} cy={32} rx={23} ry={9} transform="rotate(38 32 32)" strokeOpacity={0.5} />
          <SpectrumDot id={gradientId} cx={32} cy={32} r={4.6} />
          <circle cx={51.6} cy={22.4} r={2.4} fill={SILVER} stroke="none" />
          <circle cx={13.2} cy={45.4} r={1.8} fill={SILVER} stroke="none" opacity={0.65} />
        </g>
      )}

      {concept === "signal" && (
        <g>
          <path
            d="M10 46 L14 34 L18 42 L22 26 L26 38 L30 30 L34 34"
            fill="none"
            stroke={SILVER}
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity={0.85}
          />
          <path
            d="M34 34 L52 34"
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={3.6}
            strokeLinecap="round"
          />
          <SpectrumDot id={gradientId} cx={52} cy={34} r={3.6} />
        </g>
      )}

      {concept === "strata" && (
        <g>
          <rect x={11} y={18} width={30} height={6} rx={3} fill={SILVER} fillOpacity={0.9} />
          <rect x={19} y={29} width={34} height={6} rx={3} fill={`url(#${gradientId})`} />
          <rect x={11} y={40} width={24} height={6} rx={3} fill={SILVER} fillOpacity={0.55} />
        </g>
      )}
    </svg>
  );
}
