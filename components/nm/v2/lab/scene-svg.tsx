import type { CSSProperties, ReactNode } from "react";
import {
  FONT_CSS_VARS,
  FONT_FAMILIES,
  SPECTRUM_STOPS,
  gradientRange,
  n2,
  type FontKey,
  type Paint,
  type Prim,
  type Scene,
} from "@/components/nm/v2/lab/scene";

const FALLBACK: Record<FontKey, string> = {
  sans: "sans-serif",
  serif: "serif",
  mono: "monospace",
};

function fontStack(font: FontKey): string {
  return `var(${FONT_CSS_VARS[font]}), "${FONT_FAMILIES[font]}", ${FALLBACK[font]}`;
}

export type SceneSvgProps = {
  scene: Scene;
  className?: string;
  mono?: boolean;
  idSuffix?: string;
  decorative?: boolean;
};

/*
 * Renders a Scene as inline SVG. Silver is currentColor, the spectrum comes
 * from the --nm2-spectrum-* tokens, and `ground` is the surface the piece
 * sits on (--xp-ground, falling back to the page background).
 */
export function SceneSvg({
  scene,
  className,
  mono = false,
  idSuffix = "x",
  decorative = false,
}: SceneSvgProps) {
  const gradients = new Map<string, string>();
  const prefix = `nm2x-${scene.id}-${idSuffix}`;

  const gradientFor = (range: [number, number]) => {
    const key = `${n2(range[0])}:${n2(range[1])}`;
    let id = gradients.get(key);
    if (!id) {
      id = `${prefix}-g${gradients.size}`;
      gradients.set(key, id);
    }
    return id;
  };

  const paint = (value: Paint | undefined, prim: Prim): string => {
    if (!value) return "none";
    if (value === "ink") return "currentColor";
    if (value === "ground") return "var(--xp-ground, var(--nm2-bg))";
    if (mono) return "currentColor";
    const range = gradientRange(prim);
    return range ? `url(#${gradientFor(range)})` : "currentColor";
  };

  const render = (prim: Prim, key: number): ReactNode => {
    switch (prim.k) {
      case "g":
        return (
          <g key={key} transform={prim.transform}>
            {prim.prims.map(render)}
          </g>
        );
      case "path":
        return (
          <path
            key={key}
            d={prim.d}
            fill={paint(prim.fill, prim)}
            stroke={prim.stroke ? paint(prim.stroke, prim) : undefined}
            strokeWidth={prim.stroke ? prim.sw : undefined}
            strokeLinecap={prim.stroke ? (prim.cap ?? "round") : undefined}
            strokeLinejoin={prim.stroke ? (prim.join ?? "round") : undefined}
            opacity={prim.opacity}
          />
        );
      case "circle":
        return (
          <circle
            key={key}
            cx={prim.cx}
            cy={prim.cy}
            r={prim.r}
            fill={paint(prim.fill, prim)}
            stroke={prim.stroke ? paint(prim.stroke, prim) : undefined}
            strokeWidth={prim.stroke ? prim.sw : undefined}
            opacity={prim.opacity}
          />
        );
      case "rect":
        return (
          <rect
            key={key}
            x={prim.x}
            y={prim.y}
            width={prim.w}
            height={prim.h}
            rx={prim.rx}
            fill={paint(prim.fill, prim)}
            stroke={prim.stroke ? paint(prim.stroke, prim) : undefined}
            strokeWidth={prim.stroke ? prim.sw : undefined}
            strokeLinejoin={prim.stroke ? "round" : undefined}
            opacity={prim.opacity}
          />
        );
      case "text": {
        const style: CSSProperties = { fontFamily: fontStack(prim.font) };
        return (
          <text
            key={key}
            x={prim.xs ? prim.xs.map(n2).join(" ") : prim.x}
            y={prim.y}
            fontSize={prim.size}
            fontWeight={prim.weight}
            letterSpacing={prim.ls}
            textAnchor={prim.anchor}
            fill={paint(prim.fill, prim)}
            opacity={prim.opacity}
            style={style}
          >
            {prim.s}
          </text>
        );
      }
      case "textpath": {
        const style: CSSProperties = { fontFamily: fontStack(prim.font) };
        const pathId = `${prefix}-${prim.id}`;
        return (
          <g key={key}>
            <defs>
              <path id={pathId} d={prim.d} />
            </defs>
            <text
              fontSize={prim.size}
              fontWeight={prim.weight}
              letterSpacing={prim.ls}
              fill={paint(prim.fill, prim)}
              style={style}
            >
              <textPath href={`#${pathId}`}>{prim.s}</textPath>
            </text>
          </g>
        );
      }
    }
  };

  const body = scene.prims.map(render);
  const [vx, vy, vw, vh] = scene.viewBox;

  return (
    <svg
      viewBox={`${n2(vx)} ${n2(vy)} ${n2(vw)} ${n2(vh)}`}
      className={className}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "Negent Mind"}
      aria-hidden={decorative || undefined}
      focusable="false"
    >
      {gradients.size > 0 ? (
        <defs>
          {[...gradients.entries()].map(([key, id]) => {
            const [x1, x2] = key.split(":");
            return (
              <linearGradient
                key={id}
                id={id}
                gradientUnits="userSpaceOnUse"
                x1={x1}
                x2={x2}
                y1="0"
                y2="0"
              >
                {SPECTRUM_STOPS.map(([name, offset]) => (
                  <stop
                    key={name}
                    offset={offset}
                    style={{ stopColor: `var(--nm2-spectrum-${name})` }}
                  />
                ))}
              </linearGradient>
            );
          })}
        </defs>
      ) : null}
      {body}
    </svg>
  );
}
