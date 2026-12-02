"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useSiteMotion } from "@/components/nm/v2/motion-provider";

type Part = "a" | "b" | "c";

const NOISE: readonly (readonly [number, number])[] = Array.from({ length: 44 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233 + 4.1) * 24634.6345;
  return [790 + (a - Math.floor(a)) * 210, 240 + (b - Math.floor(b)) * 400] as const;
});

const ANNOTATIONS: readonly { part: Part; x: number; y: number; text: string }[] = [
  { part: "a", x: 790, y: 700, text: "a · dispersión" },
  { part: "b", x: 1010, y: 700, text: "b · filtrado" },
  { part: "c", x: 1190, y: 740, text: "c · holón: todo y parte" },
];

const INK = "var(--nm2-paper-ink)";
const MUTED = "var(--nm2-paper-muted)";

export function H09Cuaderno() {
  const svg = useRef<SVGSVGElement>(null);
  const { canAnimate } = useSiteMotion();
  const [active, setActive] = useState<Part | null>(null);

  useEffect(() => {
    const root = svg.current;
    if (!root) return;
    const context = gsap.context(() => {
      const strokes = root.querySelectorAll("[data-draw]");
      const points = root.querySelectorAll("[data-point]");
      const dots = root.querySelectorAll("[data-dot]");
      const labels = root.querySelectorAll("[data-label]");
      const timeline = gsap.timeline({ defaults: { ease: "power2.inOut" } });
      timeline
        .fromTo(points, { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.5, stagger: 0.03 }, 0)
        .fromTo(strokes, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, stagger: 0.35 }, 0.9)
        .fromTo(dots, { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.5, stagger: 0.18, ease: "back.out(2)" }, 2.6)
        .fromTo(labels, { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.2 }, 0.6);
      if (canAnimate) {
        gsap.to(dots, { scale: 1.28, transformOrigin: "50% 50%", duration: 1.4, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 3.4, stagger: 0.3 });
      } else {
        timeline.progress(1).pause();
      }
    }, root);
    return () => context.revert();
  }, [canAnimate]);

  const dim = (part: Part) => (active && active !== part ? 0.18 : 1);

  return (
    <svg
      ref={svg}
      className="xp-notebook"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id="xp-nb-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="var(--nm2-paper-line)" strokeWidth="1" opacity="0.55" />
        </pattern>
      </defs>
      <rect width="1600" height="900" fill="url(#xp-nb-grid)" />

      <g className="xp-nb-part" style={{ opacity: dim("a") }}>
        {NOISE.map(([x, y], i) => (
          <circle key={i} data-point cx={x} cy={y} r={4} fill={INK} opacity={0.5} />
        ))}
      </g>

      <g className="xp-nb-part" style={{ opacity: dim("b") }} fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path data-draw pathLength={1} strokeDasharray={1} d="M1040 400H1130M1114 386L1130 400L1114 414" />
        <path data-draw pathLength={1} strokeDasharray={1} d="M1040 470H1130M1114 456L1130 470L1114 484" />
      </g>

      <g className="xp-nb-part" style={{ opacity: dim("c") }}>
        <g fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round">
          <rect data-draw pathLength={1} strokeDasharray={1} x="1180" y="210" width="340" height="480" rx="30" />
          <rect data-draw pathLength={1} strokeDasharray={1} x="1228" y="296" width="244" height="320" rx="22" />
          <rect data-draw pathLength={1} strokeDasharray={1} x="1272" y="372" width="156" height="168" rx="16" />
        </g>
        <circle data-dot cx="1210" cy="240" r="9" fill="var(--nm2-spectrum-teal)" />
        <circle data-dot cx="1258" cy="326" r="9" fill="var(--nm2-spectrum-violet)" />
        <circle data-dot cx="1302" cy="402" r="9" fill="var(--nm2-spectrum-rose)" />
        <circle data-dot cx="1350" cy="456" r="13" fill="var(--nm2-spectrum-amber)" />
      </g>

      {ANNOTATIONS.map((note) => (
        <text
          key={note.part}
          data-label
          x={note.x}
          y={note.y}
          fill={MUTED}
          fontSize="22"
          className="xp-nb-note"
          onPointerEnter={() => setActive(note.part)}
          onPointerLeave={() => setActive(null)}
        >
          {note.text}
        </text>
      ))}

      <text data-label x="790" y="808" fill={INK} fontSize="34" className="xp-nb-caption">
        Fig. 1 — Del ruido a la señal
      </text>
    </svg>
  );
}
