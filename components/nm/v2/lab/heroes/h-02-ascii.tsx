"use client";

import { useBrandColors } from "@/components/nm/v2/lab/heroes/use-brand-colors";
import GradientASCII from "@/components/nm/v2/lab/heroes/vendor/GradientASCII";
import { useSiteMotion } from "@/components/nm/v2/motion-provider";

export function H02Ascii() {
  const { ref, colors } = useBrandColors();
  const { canAnimate } = useSiteMotion();
  return (
    <div ref={ref} className="xp-vendor">
      {colors ? (
        <GradientASCII
          colors={colors.spectrum}
          fontFamily={colors.fontMono}
          mouseInteraction={canAnimate}
          clickEffect={canAnimate ? undefined : "none"}
          speed={canAnimate ? undefined : 0}
        />
      ) : null}
    </div>
  );
}
