import { MARK_SCENES } from "@/components/nm/v2/lab/marks/geometry";
import type { LabProps } from "@/components/nm/v2/lab/registry";
import { SceneSvg } from "@/components/nm/v2/lab/scene-svg";

export function I06Nm({ className, mono, idSuffix }: LabProps) {
  return (
    <SceneSvg
      scene={MARK_SCENES["I-06"]()}
      className={className}
      mono={mono}
      idSuffix={idSuffix}
      decorative
    />
  );
}
