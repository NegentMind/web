import { HeroWarp } from "@/components/nm/v2/hero-warp";
import { HERO_ART } from "@/components/nm/v2/hero-preset";
import type { LabEntry } from "@/components/nm/v2/lab/registry";

export const PREVIOUS_HEROES: readonly LabEntry[] = [
  {
    id: "P-16",
    name: "Fluido (HeroWarp)",
    idea: "Shader de deformación fluida, el hero de la ronda 1",
    Component: () => <HeroWarp animate preset={HERO_ART} />,
  },
];
