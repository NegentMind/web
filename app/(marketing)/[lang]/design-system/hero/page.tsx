import { notFound } from "next/navigation";
import { ActionLink } from "@/components/nm/v2/action-link";
import { HeroWarp } from "@/components/nm/v2/hero-warp";
import { HERO_ART } from "@/components/nm/v2/hero-preset";
import { SpectralPlate } from "@/components/nm/v2/spectral-plate";
import { Wordmark } from "@/components/nm/v2/wordmark";
import { getSiteCopy } from "@/lib/content";
import { hrefFor } from "@/lib/site-routes";
import { isLocale, type Locale } from "@/lib/i18n";
import type { HeroCopy } from "@/lib/marketing-types";

/*
 * Dev-only hero comparison: three compositions, same copy, full viewport
 * each. This is a specimen, not a route that ships — the chosen direction is
 * then implemented in hero.tsx / hero-background.tsx.
 */

function Copy({ lang, hero }: { lang: Locale; hero: HeroCopy }) {
  return (
    <>
      <h2 className="nm2-hl__title">
        {hero.title}{" "}
        <span className="nm2-hl__rotor">{hero.titleWords[0]}</span>
      </h2>
      <p className="nm2-hl__lede">{hero.description}</p>
      <div className="nm2-hl__actions">
        <ActionLink href={hrefFor(lang, "projects")}>{hero.primaryAction}</ActionLink>
        <ActionLink href={hrefFor(lang, "contribute")} variant="secondary">
          {hero.secondaryAction}
        </ActionLink>
      </div>
    </>
  );
}

export default async function HeroSpecimen({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const hero = getSiteCopy(lang).hero;

  return (
    <main className="nm2-hl">
      <section className="nm2-hl__scene nm2-hl--fluido">
        <div className="nm2-hl__art">
          <HeroWarp animate={false} preset={HERO_ART} />
          <div className="nm2-hl__shade" />
        </div>
        <div className="nm2-hl__body">
          <p className="nm2-label nm2-hl__badge">A · Fluido</p>
          <Copy lang={lang} hero={hero} />
        </div>
      </section>

      <section className="nm2-hl__scene nm2-hl--placa">
        <div className="nm2-hl__art">
          <div className="nm2-hl__wash" />
          <SpectralPlate className="nm2-hl__plate" />
          <div className="nm2-hl__shade" />
        </div>
        <div className="nm2-hl__body">
          <p className="nm2-label nm2-hl__badge">B · Placa a sangre</p>
          <Copy lang={lang} hero={hero} />
        </div>
      </section>

      <section className="nm2-hl__scene nm2-hl--editorial">
        <div className="nm2-hl__band" />
        <div className="nm2-hl__body">
          <p className="nm2-label nm2-hl__badge">C · Editorial</p>
          <Wordmark variant="rounded" className="nm2-hl__mark" decorative />
          <Copy lang={lang} hero={hero} />
          <p className="nm2-hl__note">{hero.note}</p>
        </div>
      </section>
    </main>
  );
}
