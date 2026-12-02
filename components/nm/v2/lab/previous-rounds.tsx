import { ConceptMark, MARK_CONCEPTS } from "@/components/nm/v2/lab/marks/round-1-concepts";
import { SYMBOL_VARIANTS, SymbolMark } from "@/components/nm/v2/lab/marks/round-1-symbols";
import {
  WORDMARK_VARIANT_IDS,
  Wordmark,
} from "@/components/nm/v2/lab/wordmarks/round-1-variants";
import { LatticeField } from "@/components/nm/v2/lab/heroes/lattice-field";
import { OrbitField } from "@/components/nm/v2/lab/heroes/orbit-field";
import { HeroWarp } from "@/components/nm/v2/hero-warp";
import { HERO_ART } from "@/components/nm/v2/hero-preset";
import type { LabEntry, LabProps } from "@/components/nm/v2/lab/registry";

function monoClass(className: string | undefined, mono: boolean | undefined) {
  return [className, mono ? "xp-legacy-mono" : undefined].filter(Boolean).join(" ");
}

const pad = (n: number) => `P-${String(n).padStart(2, "0")}`;

const conceptEntries: LabEntry[] = MARK_CONCEPTS.map((concept, index) => ({
  id: pad(index + 1),
  name: `Concepto · ${concept.name}`,
  idea: concept.idea,
  Component: ({ className, mono }: LabProps) => (
    <ConceptMark concept={concept.id} className={monoClass(className, mono)} decorative />
  ),
}));

const symbolEntries: LabEntry[] = SYMBOL_VARIANTS.map((variant, index) => ({
  id: pad(MARK_CONCEPTS.length + index + 1),
  name: `Símbolo «n.» · ${variant.name}`,
  idea: variant.spec,
  Component: ({ className, mono }: LabProps) => (
    <SymbolMark variant={variant.id} className={monoClass(className, mono)} decorative />
  ),
}));

export const PREVIOUS_MARKS: readonly LabEntry[] = [...conceptEntries, ...symbolEntries];

export const PREVIOUS_WORDMARKS: readonly LabEntry[] = WORDMARK_VARIANT_IDS.map(
  (variant, index) => ({
    id: pad(PREVIOUS_MARKS.length + index + 1),
    name: `Wordmark · ${variant}`,
    idea: "Variante de la ronda 1 sobre el esqueleto Orbital",
    Component: ({ className }: LabProps) => (
      <Wordmark variant={variant} className={className} decorative />
    ),
  }),
);

const heroBase = PREVIOUS_MARKS.length + PREVIOUS_WORDMARKS.length;

export const PREVIOUS_HEROES: readonly LabEntry[] = [
  {
    id: pad(heroBase + 1),
    name: "Fluido (HeroWarp)",
    idea: "Shader de deformación fluida, el hero de la ronda 1",
    Component: () => <HeroWarp animate preset={HERO_ART} />,
  },
  {
    id: pad(heroBase + 2),
    name: "Retícula viva",
    idea: "Campo de puntos que se ordena y reacciona al puntero",
    Component: () => <LatticeField />,
  },
  {
    id: pad(heroBase + 3),
    name: "Órbita activa",
    idea: "Anillos y nodos orbitales en CSS",
    Component: () => <OrbitField />,
  },
];
