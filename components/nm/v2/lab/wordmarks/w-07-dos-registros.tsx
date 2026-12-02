import { WORDMARK_SCENES } from "@/components/nm/v2/lab/wordmarks/geometry";
import type { LabProps } from "@/components/nm/v2/lab/registry";
import { SceneSvg } from "@/components/nm/v2/lab/scene-svg";

export function W07DosRegistros({ className, mono, idSuffix }: LabProps) {
  return (
    <SceneSvg
      scene={WORDMARK_SCENES["W-07"]()}
      className={className}
      mono={mono}
      idSuffix={idSuffix}
    />
  );
}
