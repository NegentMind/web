"use client";

import { useEffect, useRef } from "react";
import { SpectralPlate } from "@/components/nm/v2/spectral-plate";
import { useHeroLabConfig } from "@/components/nm/v2/section-transition/transition-lab";

/**
 * Orbital plate — the home hero surface.
 *
 * Structure: carbon base, a 24/120 px rule grid, a ruler frame with tick
 * rails and the six-hue calibration strip. Colour: the spectrum returns as
 * a structured astrolabe — concentric rings drawn with a conic gradient,
 * a tick bezel and a registration core — over a quiet spectral wash.
 *
 * Why this and not the fluid warp (founder decision, 2026-12-01):
 * - the brief asks for editorial, structured and polychromatic at once; a
 *   blurred warp reads as illustration, a measured plate reads as research;
 * - the warp re-rolled one of three patterns per load, so no two visits
 *   matched, and it cost a 676 KB poster plus a WebGL context;
 * - the rings keep the spectrum as the differentiator while the grid and
 *   the ruler keep it legible as an instrument.
 *
 * Motion: the rings turn on their own (CSS, 120–200 s) and the whole plate
 * drifts a few pixels against the pointer. Both are killed by the global
 * reduced-motion contract (`html[data-motion="off"]` and the media query),
 * so the plate stays a still, readable plate when motion is not wanted.
 *
 * The fluid art still ships where it is the subject rather than the
 * backdrop: `hero-warp.tsx` (design-system plate) and `art-mount.tsx`.
 */
export function HeroBackground({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const lab = useHeroLabConfig();

  // Fullbleed is the shipped default; the lab can pin the framed variant.
  useEffect(() => {
    const hero = host.current?.closest<HTMLElement>(".nm2-hero");
    if (!hero) return;
    if (lab) hero.dataset.fullbleed = lab.fullbleed ? "true" : "false";
    return () => {
      delete hero.dataset.fullbleed;
    };
  }, [lab]);

  // Pointer drift: ±18/±12 px, one frame per move, reset on leave. The rings
  // rotate through their own CSS animation; this only moves the group.
  useEffect(() => {
    const hero = host.current?.closest<HTMLElement>(".nm2-hero");
    const plate = host.current?.querySelector<HTMLElement>(".nm2-hero-orbit");
    if (!hero || !plate) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    let frame = 0;

    const place = (x: number, y: number) => {
      plate.style.setProperty("--nm2-orbit-x", `${x.toFixed(1)}px`);
      plate.style.setProperty("--nm2-orbit-y", `${y.toFixed(1)}px`);
    };

    const move = (event: PointerEvent) => {
      if (!fine.matches || event.pointerType === "touch") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        place(nx * -18, ny * -12);
      });
    };

    const reset = () => {
      cancelAnimationFrame(frame);
      place(0, 0);
    };

    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", reset, { passive: true });
    hero.addEventListener("pointercancel", reset, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      hero.removeEventListener("pointercancel", reset);
    };
  }, []);

  return (
    <div ref={host} className={`nm2-hero-art ${className}`} aria-hidden="true">
      <div className="nm2-hero-art__wash" />
      <div className="nm2-measure__grid" />
      <SpectralPlate className="nm2-hero-orbit" />
      <div className="nm2-measure__frame" />
      <div className="nm2-measure__spectrum" />
      <div className="nm2-hero-art__grain" />
      <div className="nm2-hero-art__shade" />
    </div>
  );
}
