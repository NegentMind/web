import { notFound } from "next/navigation";
import { ActionLink } from "@/components/nm/v2/action-link";
import { HeroWarp } from "@/components/nm/v2/hero-warp";
import { HERO_ART } from "@/components/nm/v2/hero-preset";
import { LatticeField } from "@/components/nm/v2/lab/heroes/lattice-field";
import { OrbitField } from "@/components/nm/v2/lab/heroes/orbit-field";
import { getSiteCopy } from "@/lib/content";
import { hrefFor } from "@/lib/site-routes";
import { isLocale, type Locale } from "@/lib/i18n";
import type { HeroCopy } from "@/lib/marketing-types";

/*
 * Dev-only hero comparison: three animated, interactive surfaces with the
 * real copy, one viewport each. The chosen direction is then implemented in
 * hero.tsx / hero-background.tsx; nothing here ships.
 */

function Copy({ lang, hero }: { lang: Locale; hero: HeroCopy }) {
  return (
    <>
      <h2 className="nm2-hl__title">
        {hero.title} <span className="nm2-hl__rotor">{hero.titleWords[0]}</span>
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
          <HeroWarp animate preset={HERO_ART} />
          <div className="nm2-hl__shade" />
        </div>
        <div className="nm2-hl__body">
          <p className="nm2-label nm2-hl__badge">A · Fluido</p>
          <Copy lang={lang} hero={hero} />
        </div>
      </section>

      <section className="nm2-hl__scene nm2-hl--lattice">
        <div className="nm2-hl__art">
          <LatticeField />
          <div className="nm2-hl__shade nm2-hl__shade--soft" />
        </div>
        <div className="nm2-hl__body">
          <p className="nm2-label nm2-hl__badge">B · Retícula viva</p>
          <Copy lang={lang} hero={hero} />
        </div>
      </section>

      <section className="nm2-hl__scene nm2-hl--orbit">
        <div className="nm2-hl__art">
          <div className="nm2-hl__wash" />
          <OrbitField />
          <div className="nm2-hl__shade nm2-hl__shade--soft" />
        </div>
        <div className="nm2-hl__body">
          <p className="nm2-label nm2-hl__badge">C · Órbita activa</p>
          <Copy lang={lang} hero={hero} />
        </div>
      </section>
    </main>
  );
}
