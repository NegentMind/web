import { notFound } from "next/navigation";
import { Wordmark, type WordmarkVariant } from "@/components/nm/v2/lab/wordmarks/round-1-variants";
import { isLocale } from "@/lib/i18n";

/*
 * Dev-only wordmark specimen. The current text lockup for comparison, then
 * five code-generated variants of the same skeleton at bar, display and
 * heading-pairing scale. 404s outside development, like the rest of the
 * gallery.
 */

type Option = {
  id: WordmarkVariant | "current";
  index: string;
  name: string;
  spec: string;
  note: string;
};

const OPTIONS: readonly Option[] = [
  {
    id: "current",
    index: "00",
    name: "Actual (texto)",
    spec: "Plex Sans 600 · 0.06em",
    note: "El lockup en producción hoy: compuesto con la fuente de títulos, no con geometría propia.",
  },
  {
    id: "orbital",
    index: "01",
    name: "Orbital",
    spec: "trazo 13 · bevel · butt",
    note: "El lettering aprobado, ahora generado en código desde la tabla de glifos.",
  },
  {
    id: "rounded",
    index: "02",
    name: "Redondeado",
    spec: "trazo 15 · round · round",
    note: "Mismo esqueleto, uniones y remates redondos: entra en la familia del símbolo «n.».",
  },
  {
    id: "heavy",
    index: "03",
    name: "Peso alto",
    spec: "trazo 19 · round",
    note: "El máximo peso antes de que los contrafuertes de G y D se cierren: el techo del sistema.",
  },
  {
    id: "fine",
    index: "04",
    name: "Fino editorial",
    spec: "trazo 8 · round · +8 % tracking",
    note: "Monoline fino y aireado: deja respirar la serif del cuerpo.",
  },
  {
    id: "structural",
    index: "05",
    name: "Estructural",
    spec: "trazo 12 · miter · butt · −3 %",
    note: "Uniones en ángulo y cadencia cerrada: pega con la grotesca de los títulos.",
  },
];

function Lockup({ id }: { id: Option["id"] }) {
  if (id === "current") {
    return (
      <span className="nm2-wm nm2-wm--current">
        NEGENT MIND
        <i className="nm2-wm__dot" aria-hidden="true" />
      </span>
    );
  }
  return <Wordmark variant={id} decorative />;
}

export default async function LogoSpecimen({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <main className="nm2-logo-lab">
      <header className="nm2-logo-lab__intro">
        <p className="nm2-label">Specimen interno · dev</p>
        <h1 className="nm2-logo-lab__title">Variantes del wordmark</h1>
        <p className="nm2-logo-lab__lede">
          Cinco lockups generados en código desde una sola tabla de glifos: el
          trazo, la unión, el remate, el tracking y el punto son parámetros, no
          redibujos. Cada variante se muestra a escala de barra y de portada, y
          emparejada con un titular para juzgar la convivencia con la página.
        </p>
      </header>

      {OPTIONS.map((option) => (
        <article
          className={`nm2-logo-option nm2-logo-option--${option.id}`}
          key={option.id}
        >
          <div className="nm2-logo-option__meta">
            <span className="nm2-logo-option__index">{option.index}</span>
            <div>
              <h2 className="nm2-logo-option__name">{option.name}</h2>
              <p className="nm2-label nm2-logo-option__spec">{option.spec}</p>
              <p className="nm2-logo-option__note">{option.note}</p>
            </div>
          </div>

          <div className="nm2-logo-option__stage">
            <div className="nm2-logo-option__scale">
              <span className="nm2-label">Barra · 136 px</span>
              <div className="nm2-logo-option__bar">
                <Lockup id={option.id} />
                <span className="nm2-logo-option__nav">
                  Inicio · Proyectos · El laboratorio
                </span>
              </div>
            </div>

            <div className="nm2-logo-option__scale">
              <span className="nm2-label">Portada</span>
              <div className="nm2-logo-option__display">
                <Lockup id={option.id} />
              </div>
            </div>

            <div className="nm2-logo-option__scale">
              <span className="nm2-label">Con titular</span>
              <div className="nm2-logo-option__pairing">
                <span className="nm2-logo-option__mark">
                  <Lockup id={option.id} />
                </span>
                <h3 className="nm2-heading">Infraestructura alrededor del modelo.</h3>
              </div>
            </div>
          </div>
        </article>
      ))}
    </main>
  );
}
