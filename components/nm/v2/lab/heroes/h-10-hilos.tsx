"use client";

import { useBrandColors } from "@/components/nm/v2/lab/heroes/use-brand-colors";
import Threads from "@/components/nm/v2/lab/heroes/vendor/Threads";
import { useSiteMotion } from "@/components/nm/v2/motion-provider";

export function H10Hilos() {
  const { ref, colors } = useBrandColors();
  const { canAnimate } = useSiteMotion();
  return (
    <div ref={ref} className="xp-vendor">
      {colors ? (
        <Threads
          color={colors.silver}
          accentColor={colors.spectrum[2]}
          enableMouseInteraction={canAnimate}
          paused={!canAnimate}
        />
      ) : null}
    </div>
  );
}
