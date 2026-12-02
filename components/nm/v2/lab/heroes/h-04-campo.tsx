"use client";

import { useBrandColors } from "@/components/nm/v2/lab/heroes/use-brand-colors";
import FluxLines from "@/components/nm/v2/lab/heroes/vendor/FluxLines";
import { useSiteMotion } from "@/components/nm/v2/motion-provider";

export function H04Campo() {
  const { ref, colors } = useBrandColors();
  const { canAnimate } = useSiteMotion();
  return (
    <div ref={ref} className="xp-vendor">
      {colors ? (
        <FluxLines
          colors={[colors.ice, colors.silver, colors.spectrum[0]]}
          transparent
          mouseInteraction={canAnimate}
          clickSwirl={canAnimate}
          paused={!canAnimate}
        />
      ) : null}
    </div>
  );
}
