import type { Locale } from "@/lib/i18n";
import type { HeroCopy } from "@/lib/marketing-types";
import { hrefFor } from "@/lib/site-routes";
import { ActionLink } from "@/components/nm/v2/action-link";
import { BrandMark } from "@/components/nm/v2/brand-mark";
import { HeroBackground } from "@/components/nm/v2/hero-background";
import { HeroEntrance } from "@/components/nm/v2/hero-entrance";
import { RotatingWord } from "@/components/nm/v2/rotating-word";

/**
 * Content and navigation are server-rendered. The two client leaves enhance
 * this composition; neither WebGL nor an entrance animation gates the page.
 * Hierarchy: headline with the spectrum-inked rotating word, the actions
 * anchored left — each carrying its route as a mono micro-label — and the
 * support line closing the same row off-axis on the right.
 */
export function Hero({ lang, copy }: { lang: Locale; copy: HeroCopy }) {
  return (
    <section className="nm2-hero" aria-labelledby="hero-heading">
      {/* The opener's surface is the measured field in HeroBackground: pure
          CSS (rule grid + ruler frame + spectrum scale), so the h1 is the
          LCP and no image or WebGL context is requested. */}
      <HeroBackground />
      <HeroEntrance>
        <div className="nm2-hero__intro">
          {/* One canonical name: the static line plus the spectrum words,
              properly separated. The rotor is aria-hidden, so without an
              explicit name the heading would expose "…model:MEMORY" glued
              together and a duplicate sr-only copy (WCAG 1.3.1/2.4.6). */}
          <h1
            id="hero-heading"
            className="nm2-hero__title"
            data-hero-reveal
            aria-label={`${copy.title} ${copy.titleWords.join(", ")}`}
          >
            {copy.title}{" "}
            <RotatingWord words={copy.titleWords} />
          </h1>
          {/* DOM order matters: actions before lede so both share the grid's
              second row and baseline-align on desktop. */}
          <div className="nm2-hero__actions" data-hero-reveal>
            <div className="nm2-hero__action">
              <ActionLink href={hrefFor(lang, "projects")} variant="primary">
                {copy.primaryAction}
              </ActionLink>
              <span className="nm2-hero__action-path nm2-label" aria-hidden="true">
                {hrefFor(lang, "projects")}
              </span>
            </div>
            <div className="nm2-hero__action">
              <ActionLink href={hrefFor(lang, "contribute")} variant="secondary">
                {copy.secondaryAction}
              </ActionLink>
              <span className="nm2-hero__action-path nm2-label" aria-hidden="true">
                {hrefFor(lang, "contribute")}
              </span>
            </div>
          </div>
          <p className="nm2-hero__lede" data-hero-reveal>
            {copy.description}
          </p>
        </div>
        <div className="nm2-hero__meta">
          <p className="nm2-hero__note">{copy.note}</p>
        </div>
        <div className="nm2-hero__signature" data-hero-reveal>
          <BrandMark variant="wordmark" className="nm2-hero__wordmark" decorative />
        </div>
      </HeroEntrance>
    </section>
  );
}
