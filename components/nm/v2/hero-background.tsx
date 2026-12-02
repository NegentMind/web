"use client";

import { useEffect, useRef } from "react";
import { useHeroLabConfig } from "@/components/nm/v2/section-transition/transition-lab";

/**
 * Measured hero field.
 *
 * The home hero ships as an instrument surface: carbon base, a 24/120 px rule
 * grid, a ruler frame with tick rails and the six-hue spectrum as a
 * calibration strip — not the fluid spectrum warp it used to mount.
 *
 * Why the change (founder decision, 2026-12-01):
 * - The warp read as an editorial illustration; the product is
 *   infrastructure and the opener has to say so before the copy does.
 * - It re-rolled one of three patterns on every load, so no two visits
 *   showed the same surface.
 * - It cost a 676 KB poster plus a WebGL context for a decorative layer.
 *   With the field in CSS the h1 is the LCP and nothing is downloaded.
 *
 * The fluid art is still shipped where it is the subject rather than the
 * backdrop: `hero-warp.tsx` (design-system art plate) and `art-mount.tsx`
 * (section-scoped mounts).
 */
export function HeroBackground({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const lab = useHeroLabConfig();

  // Fullbleed is the shipped default; the lab can pin the framed variant.
  // The section carries the flag so layout/legibility CSS never has to know
  // about the lab.
  useEffect(() => {
    const hero = host.current?.closest<HTMLElement>(".nm2-hero");
    if (!hero) return;
    if (lab) hero.dataset.fullbleed = lab.fullbleed ? "true" : "false";
    return () => {
      delete hero.dataset.fullbleed;
    };
  }, [lab]);

  return (
    <div ref={host} className={`nm2-hero-art ${className}`} aria-hidden="true">
      <div className="nm2-measure__grid" />
      <div className="nm2-measure__frame" />
      <div className="nm2-measure__spectrum" />
      <div className="nm2-hero-art__grain" />
      <div className="nm2-hero-art__shade" />
    </div>
  );
}
