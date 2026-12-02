"use client";

import { useBrandColors } from "@/components/nm/v2/lab/heroes/use-brand-colors";
import Topography from "@/components/nm/v2/lab/heroes/vendor/Topography";
import { useSiteMotion } from "@/components/nm/v2/motion-provider";

export function H03Topografia() {
  const { ref, colors } = useBrandColors();
  const { canAnimate } = useSiteMotion();
  return (
    <div ref={ref} className="xp-vendor">
      {colors ? (
        <Topography
          color={colors.silver}
          opacity={0.45}
          mouseInteraction={canAnimate}
          clickEffect={canAnimate ? undefined : "none"}
          hoverEffect="lift"
          speed={canAnimate ? undefined : 0}
        />
      ) : null}
      <div className="xp-tint xp-tint--top" aria-hidden="true" />
    </div>
  );
}
