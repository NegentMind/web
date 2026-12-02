import { notFound } from "next/navigation";
import { ConceptMark, MARK_CONCEPTS } from "@/components/nm/v2/lab/marks/round-1-concepts";
import { SymbolMark } from "@/components/nm/v2/lab/marks/round-1-symbols";
import { isLocale } from "@/lib/i18n";

/*
 * Dev-only mark specimen: the incumbent «n.» plus five candidate marks, each
 * at the sizes a favicon and an avatar actually render at, circle-cropped
 * like a social profile and on paper. 404s outside development.
 */

const SIZES = [128, 64, 32, 24, 16] as const;

export default async function MarkSpecimen({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const entries = [
    {
      key: "incumbent",
      name: "«n.» (actual)",
      idea: "El símbolo en producción",
      note: "Se queda como referencia: es el mark que hoy usan favicon, avatar y sellos.",
      render: (decorative: boolean) => <SymbolMark variant="plate" decorative={decorative} />,
    },
    ...MARK_CONCEPTS.map((concept) => ({
      key: concept.id,
      name: concept.name,
      idea: concept.idea,
      note: concept.note,
      render: (decorative: boolean) => (
        <ConceptMark concept={concept.id} decorative={decorative} />
      ),
    })),
  ];

  return (
    <main className="nm2-logo-lab">
      <header className="nm2-logo-lab__intro">
        <p className="nm2-label">Specimen interno · dev</p>
        <h1 className="nm2-logo-lab__title">Marcas candidatas</h1>
        <p className="nm2-logo-lab__lede">
          Cinco ideas distintas de lo que la marca es, no variantes del mismo
          «n.»: orden que emerge del ruido, holón, órbita, señal y estratos de
          memoria. Cada una a 128, 64, 32, 24 y 16 px, recortada en círculo y
          sobre papel.
        </p>
      </header>

      {entries.map((entry, index) => (
        <article className="nm2-mark-option" key={entry.key}>
          <div className="nm2-logo-option__meta">
            <span className="nm2-logo-option__index">
              {String(index).padStart(2, "0")}
            </span>
            <div>
              <h2 className="nm2-logo-option__name">{entry.name}</h2>
              <p className="nm2-label nm2-logo-option__spec">{entry.idea}</p>
              <p className="nm2-logo-option__note">{entry.note}</p>
            </div>
          </div>

          <div className="nm2-mark-option__stage">
            <div className="nm2-mark-option__sizes">
              {SIZES.map((size) => (
                <figure className="nm2-mark-option__size" key={size}>
                  <span className="nm2-mark-option__glyph" data-size={size}>
                    {entry.render(true)}
                  </span>
                  <figcaption className="nm2-label">{size} px</figcaption>
                </figure>
              ))}
            </div>

            <div className="nm2-mark-option__contexts">
              <figure className="nm2-mark-option__context">
                <span className="nm2-label">Recorte social · círculo</span>
                <span className="nm2-mark-option__avatar">{entry.render(true)}</span>
              </figure>
              <figure className="nm2-mark-option__context">
                <span className="nm2-label">Sobre papel</span>
                <span className="nm2-mark-option__paper">{entry.render(true)}</span>
              </figure>
            </div>
          </div>
        </article>
      ))}
    </main>
  );
}
