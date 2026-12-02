import type { ComponentType } from "react";
import { H01Trama } from "@/components/nm/v2/lab/heroes/h-01-trama";
import { H02Ascii } from "@/components/nm/v2/lab/heroes/h-02-ascii";
import { H03Topografia } from "@/components/nm/v2/lab/heroes/h-03-topografia";
import { H04Campo } from "@/components/nm/v2/lab/heroes/h-04-campo";
import { H05Palabra } from "@/components/nm/v2/lab/heroes/h-05-palabra";
import { H06Holon3D } from "@/components/nm/v2/lab/heroes/h-06-holon-3d";
import { H07Indexado } from "@/components/nm/v2/lab/heroes/h-07-indexado";
import { H08Prisma } from "@/components/nm/v2/lab/heroes/h-08-prisma";
import { H09Cuaderno } from "@/components/nm/v2/lab/heroes/h-09-cuaderno";
import { H10Hilos } from "@/components/nm/v2/lab/heroes/h-10-hilos";
import { I01Emergencia } from "@/components/nm/v2/lab/marks/i-01-emergencia";
import { I02Arco } from "@/components/nm/v2/lab/marks/i-02-arco";
import { I03Holon } from "@/components/nm/v2/lab/marks/i-03-holon";
import { I04Contexto } from "@/components/nm/v2/lab/marks/i-04-contexto";
import { I05Convergencia } from "@/components/nm/v2/lab/marks/i-05-convergencia";
import { I06Nm } from "@/components/nm/v2/lab/marks/i-06-nm";
import { I07Registro } from "@/components/nm/v2/lab/marks/i-07-registro";
import { I08Ciclo } from "@/components/nm/v2/lab/marks/i-08-ciclo";
import { I09Pliegue } from "@/components/nm/v2/lab/marks/i-09-pliegue";
import { I10Plomada } from "@/components/nm/v2/lab/marks/i-10-plomada";
import { L01Horizontal } from "@/components/nm/v2/lab/wordmarks/l-01-horizontal";
import { L02Apilado } from "@/components/nm/v2/lab/wordmarks/l-02-apilado";
import { L03Sello } from "@/components/nm/v2/lab/wordmarks/l-03-sello";
import { W01Minuscula } from "@/components/nm/v2/lab/wordmarks/w-01-minuscula";
import { W02DosTonos } from "@/components/nm/v2/lab/wordmarks/w-02-dos-tonos";
import { W03Estarcido } from "@/components/nm/v2/lab/wordmarks/w-03-estarcido";
import { W04Extendido } from "@/components/nm/v2/lab/wordmarks/w-04-extendido";
import { W05Cabecera } from "@/components/nm/v2/lab/wordmarks/w-05-cabecera";
import { W06Serif } from "@/components/nm/v2/lab/wordmarks/w-06-serif";
import { W07DosRegistros } from "@/components/nm/v2/lab/wordmarks/w-07-dos-registros";
import { W08RedondaPesada } from "@/components/nm/v2/lab/wordmarks/w-08-redonda-pesada";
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
  { id: "I-01", name: "Emergencia", idea: "La n emerge del ruido (negentropía)", Component: I01Emergencia },
  { id: "I-02", name: "Arco", idea: "La infraestructura sostiene el modelo", Component: I02Arco },
  { id: "I-03", name: "Holón recursivo", idea: "Cada parte es un todo (Koestler)", Component: I03Holon },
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
  {
    id: "I-09",
    name: "Pliegue",
    idea: "La página de investigación: el color está en el reverso. Riesgo: puede leerse como un icono de documento genérico.",
    Component: I09Pliegue,
  },
  { id: "I-10", name: "Plomada", idea: "Prudencia: la referencia contra la que se verifica todo", Component: I10Plomada },
];

export const WORDMARKS: readonly LabEntry[] = [
  { id: "W-01", name: "Minúscula geométrica", idea: "Hermana directa del símbolo «n.»: la i lleva el punto espectral", Component: W01Minuscula },
  { id: "W-02", name: "Una palabra, dos tonos", idea: "«negentmind» sin espacio; «mind» al 55 % de plata", Component: W02DosTonos },
  { id: "W-03", name: "Estarcido", idea: "Mayúsculas con cortes de estarcido en cada unión y punto de cierre", Component: W03Estarcido },
  { id: "W-04", name: "Instrumento extendido", idea: "Mayúsculas extendidas y ligeras, tracking amplio, remates cuadrados", Component: W04Extendido },
  { id: "W-05", name: "Cabecera apilada", idea: "NEGENT sobre MIND, filete y pie «APPLIED AI RESEARCH» justificado", Component: W05Cabecera },
  { id: "W-06", name: "Serif editorial", idea: "Source Serif 600 con tilde espectral; texto vivo, se convierte a contornos al elegir", Component: W06Serif },
  { id: "W-07", name: "Dos registros", idea: "«negent» geométrico + «mind» en monoespaciada, punto de cierre", Component: W07DosRegistros },
  { id: "W-08", name: "Mayúscula redonda pesada", idea: "Trazo 150 y remates redondos: el peso del símbolo «n.»", Component: W08RedondaPesada },
  { id: "W-09", name: "Matriz de puntos", idea: "Mayúsculas en matriz 5×7; la D vira al espectro", Component: W09Matriz },
  { id: "W-10", name: "Anomalía", idea: "La I de MIND es una cápsula espectral: un único detalle", Component: W10Anomalia },
];

export const LOCKUPS: readonly LabEntry[] = [
  { id: "L-01", name: "Horizontal", idea: "Isotipo Arco + wordmark en minúscula geométrica", Component: L01Horizontal },
  { id: "L-02", name: "Apilado", idea: "Isotipo Emergencia centrado sobre la mayúscula redonda pesada", Component: L02Apilado },
  { id: "L-03", name: "Sello", idea: "Insignia circular con la marca de registro y el lema en anillo", Component: L03Sello },
];

export const HEROES: readonly LabEntry[] = [
  { id: "H-01", name: "Trama", idea: "Impresión: lo analógico como textura", Component: H01Trama },
  { id: "H-02", name: "ASCII espectral", idea: "El código como materia", Component: H02Ascii },
  { id: "H-03", name: "Topografía", idea: "Cartografía de investigación", Component: H03Topografia },
  { id: "H-04", name: "Campo", idea: "Orden contra la entropía", Component: H04Campo },
  { id: "H-05", name: "Palabra que se ordena", idea: "El titular emerge del ruido", Component: H05Palabra },
  { id: "H-06", name: "Holón 3D", idea: "Todo y parte: el holón", Component: H06Holon3D },
  { id: "H-07", name: "Indexado", idea: "La memoria se ordena al indexarse", Component: H07Indexado },
  { id: "H-08", name: "Prisma", idea: "Una señal, todo el espectro", Component: H08Prisma },
  { id: "H-09", name: "Cuaderno", idea: "Investigación en papel", Component: H09Cuaderno, surface: "paper" },
  { id: "H-10", name: "Hilos", idea: "El contexto que conecta", Component: H10Hilos },
];
