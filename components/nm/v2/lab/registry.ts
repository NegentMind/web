import type { ComponentType } from "react";

export type LabProps = { className?: string; mono?: boolean };

export type LabEntry = {
  id: string;
  name: string;
  idea: string;
  Component: ComponentType<LabProps>;
};

export const MARKS: readonly LabEntry[] = [];
export const WORDMARKS: readonly LabEntry[] = [];
export const LOCKUPS: readonly LabEntry[] = [];
export const HEROES: readonly LabEntry[] = [];
