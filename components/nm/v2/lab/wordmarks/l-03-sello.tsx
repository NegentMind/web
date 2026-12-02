import { LOCKUP_SCENES } from "@/components/nm/v2/lab/wordmarks/geometry";
import type { LabProps } from "@/components/nm/v2/lab/registry";
import { SceneSvg } from "@/components/nm/v2/lab/scene-svg";

export function L03Sello({ className, mono, idSuffix }: LabProps) {
  return (
    <SceneSvg
      scene={LOCKUP_SCENES["L-03"]()}
      className={className}
      mono={mono}
      idSuffix={idSuffix}
    />
  );
}
