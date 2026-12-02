import { ActionLink } from "@/components/nm/v2/action-link";
import { hrefFor } from "@/lib/site-routes";
import type { Locale } from "@/lib/i18n";
import type { HeroCopy } from "@/lib/marketing-types";

export function HeroCopyBlock({ lang, hero }: { lang: Locale; hero: HeroCopy }) {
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
