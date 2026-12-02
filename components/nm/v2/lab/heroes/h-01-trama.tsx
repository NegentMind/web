"use client";

import { useBrandColors } from "@/components/nm/v2/lab/heroes/use-brand-colors";
import Dither from "@/components/nm/v2/lab/heroes/vendor/Dither";
import { useSiteMotion } from "@/components/nm/v2/motion-provider";

export function H01Trama() {
  const { ref, colors } = useBrandColors();
  const { canAnimate } = useSiteMotion();
  return (
    <div ref={ref} className="xp-vendor">
      {colors ? (
        <Dither
          waveColor={colors.silver}
          backgroundColor={colors.carbon}
          palette={[colors.carbon, colors.silver]}
          ditherMode="bayer"
          colorNum={2}
          pixelSize={4}
          waveAmplitude={0.5}
          waveFrequency={1.5}
          waveSpeed={0.025}
          contrast={1.3}
          brightness={-0.22}
          mouseEffect="ripple"
          enableMouseInteraction={canAnimate}
          clickRipple={canAnimate}
          disableAnimation={!canAnimate}
        />
      ) : null}
      <div className="xp-tint xp-tint--x" aria-hidden="true" />
    </div>
  );
}
