import type { ComponentType } from "react";
import { H01Trama } from "@/components/nm/v2/lab/heroes/h-01-trama";
import { H02Ascii } from "@/components/nm/v2/lab/heroes/h-02-ascii";
import { H04Campo } from "@/components/nm/v2/lab/heroes/h-04-campo";
import { H05Palabra } from "@/components/nm/v2/lab/heroes/h-05-palabra";
import { H06Holon3D } from "@/components/nm/v2/lab/heroes/h-06-holon-3d";
import { H10Hilos } from "@/components/nm/v2/lab/heroes/h-10-hilos";
import { I02Arco } from "@/components/nm/v2/lab/marks/i-02-arco";
import { I04Contexto } from "@/components/nm/v2/lab/marks/i-04-contexto";
import { I05Convergencia } from "@/components/nm/v2/lab/marks/i-05-convergencia";
import { I06Nm } from "@/components/nm/v2/lab/marks/i-06-nm";
import { I07Registro } from "@/components/nm/v2/lab/marks/i-07-registro";
import { I08Ciclo } from "@/components/nm/v2/lab/marks/i-08-ciclo";
import { W06Serif } from "@/components/nm/v2/lab/wordmarks/w-06-serif";
import { W09Matriz } from "@/components/nm/v2/lab/wordmarks/w-09-matriz";
import { W10Anomalia } from "@/components/nm/v2/lab/wordmarks/w-10-anomalia";

export type LabProps = {
  className?: string;
  mono?: boolean;
  /** Unique per rendered instance so SVG gradient ids never collide. */
  idSuffix?: string;
  /** Rotor words of the hero copy, for heroes that set them. */
  words?: readonly string[];
};

export type LabEntry = {
  id: string;
  name: string;
  idea: string;
  Component: ComponentType<LabProps>;
  surface?: "carbon" | "paper";
};

export const MARKS: readonly LabEntry[] = [
  { id: "I-02", name: "Arco", idea: "La infraestructura sostiene el modelo", Component: I02Arco },
  { id: "I-04", name: "Contexto", idea: "La ventana de contexto que contiene al modelo", Component: I04Contexto },
  { id: "I-05", name: "Convergencia", idea: "El orden converge hacia un punto", Component: I05Convergencia },
  { id: "I-06", name: "nm.", idea: "El nombre en un solo trazo: ritmo de señal", Component: I06Nm },
  { id: "I-07", name: "Registro", idea: "Precisión de imprenta: la marca de registro", Component: I07Registro },
  {
    id: "I-08",
    name: "Ciclo",
    idea: "Ejecución y verificación: el lazo cerrado. Riesgo: puede leerse como un interruptor.",
    Component: I08Ciclo,
  },
];

export const WORDMARKS: readonly LabEntry[] = [
  { id: "W-06", name: "Serif editorial", idea: "Source Serif 600 con tilde espectral; texto vivo, se convierte a contornos al elegir", Component: W06Serif },
  { id: "W-09", name: "Matriz de puntos", idea: "Mayúsculas en matriz 5×7; la D vira al espectro", Component: W09Matriz },
  { id: "W-10", name: "Anomalía", idea: "La I de MIND es una cápsula espectral: un único detalle", Component: W10Anomalia },
];

export const LOCKUPS: readonly LabEntry[] = [];

export const HEROES: readonly LabEntry[] = [
  { id: "H-01", name: "Trama", idea: "Impresión: lo analógico como textura", Component: H01Trama },
  { id: "H-02", name: "ASCII espectral", idea: "El código como materia", Component: H02Ascii },
  { id: "H-04", name: "Campo", idea: "Orden contra la entropía", Component: H04Campo },
  { id: "H-05", name: "Palabra que se ordena", idea: "El titular emerge del ruido", Component: H05Palabra },
  { id: "H-06", name: "Teseracto", idea: "El holón en cuatro dimensiones", Component: H06Holon3D },
  { id: "H-10", name: "Hilos", idea: "El contexto que conecta", Component: H10Hilos },
];
