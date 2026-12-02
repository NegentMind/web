import { HeroCopyBlock } from "@/components/nm/v2/lab/hero-copy";
import { LazyMount } from "@/components/nm/v2/lab/lazy-mount";
import type { ArchiveItem } from "@/components/nm/v2/lab/archive-scan";
import type { LabEntry } from "@/components/nm/v2/lab/registry";
import type { Locale } from "@/lib/i18n";
import type { HeroCopy } from "@/lib/marketing-types";

const MARK_SIZES = [128, 64, 32, 24, 16] as const;

function CardMeta({ entry, status }: { entry: LabEntry; status?: string }) {
  return (
    <header className="xp-card__meta">
      <span className="xp-card__id">{entry.id}</span>
      <div>
        <h3 className="xp-card__name">{entry.name}</h3>
        <p className="xp-card__idea">{entry.idea}</p>
      </div>
      {status ? <span className="xp-card__status">{status}</span> : null}
    </header>
  );
}

export function MarkCard({ entry, status }: { entry: LabEntry; status?: string }) {
  const { Component } = entry;
  return (
    <article className="xp-card xp-mark" id={entry.id}>
      <CardMeta entry={entry} status={status} />
      <div className="xp-mark__sizes">
        {MARK_SIZES.map((size) => (
          <figure className="xp-mark__size" key={size} data-size={size}>
            <Component idSuffix={`s${size}`} />
            <figcaption className="nm2-label">{size} px</figcaption>
          </figure>
        ))}
      </div>
      <div className="xp-mark__contexts">
        <figure className="xp-mark__context">
          <span className="xp-mark__avatar">
            <Component idSuffix="circle" />
          </span>
          <figcaption className="nm2-label">Círculo · 96</figcaption>
        </figure>
        <figure className="xp-mark__context">
          <span className="xp-mark__paper">
            <Component idSuffix="paper" />
          </span>
          <figcaption className="nm2-label">Papel</figcaption>
        </figure>
        <figure className="xp-mark__context">
          <span className="xp-mark__mono">
            <Component mono idSuffix="mono" />
          </span>
          <figcaption className="nm2-label">Monocromo</figcaption>
        </figure>
      </div>
    </article>
  );
}

export function WordmarkCard({ entry, status }: { entry: LabEntry; status?: string }) {
  const { Component } = entry;
  return (
    <article className="xp-card xp-wm" id={entry.id}>
      <CardMeta entry={entry} status={status} />
      <div className="xp-wm__row">
        <figure className="xp-wm__cell xp-wm__cell--carbon" data-width="320">
          <Component idSuffix="w320" />
          <figcaption className="nm2-label">320 px · carbón</figcaption>
        </figure>
        <figure className="xp-wm__cell xp-wm__cell--carbon" data-width="140">
          <Component idSuffix="w140" />
          <figcaption className="nm2-label">140 px · nav</figcaption>
        </figure>
        <figure className="xp-wm__cell xp-wm__cell--paper" data-width="320">
          <Component idSuffix="paper" />
          <figcaption className="nm2-label">320 px · papel</figcaption>
        </figure>
      </div>
    </article>
  );
}

export function HeroCard({
  entry,
  lang,
  hero,
  status,
}: {
  entry: LabEntry;
  lang: Locale;
  hero: HeroCopy;
  status?: string;
}) {
  const { Component } = entry;
  return (
    <article className="xp-card xp-hero" id={entry.id}>
      <CardMeta entry={entry} status={status} />
      <div
        className={entry.surface === "paper" ? "xp-hero__frame xp-hero__frame--paper" : "xp-hero__frame"}
        data-hero-frame
      >
        <LazyMount className="xp-hero__art">
          <Component words={hero.titleWords} />
        </LazyMount>
        <div className="nm2-hl__shade nm2-hl__shade--soft xp-hero__shade" />
        <div className="nm2-hl__body xp-hero__body">
          <HeroCopyBlock lang={lang} hero={hero} />
        </div>
      </div>
    </article>
  );
}

export const formatKb = (bytes: number) =>
  `${(bytes / 1024).toLocaleString("en-US", { maximumFractionDigits: 1 })} KB`;

export function ArchiveCard({ item }: { item: ArchiveItem }) {
  const src = `/dev-assets/${item.rel.split("/").map(encodeURIComponent).join("/")}`;
  return (
    <article className="xp-card xp-asset" id={item.id}>
      <div className="xp-asset__preview">
        {item.kind === "video" ? (
          <video src={src} muted loop playsInline preload="metadata" controls />
        ) : (
          // Plain <img>: the point is previewing the file itself.
          <img src={src} alt={item.name} loading="lazy" />
        )}
      </div>
      <div className="xp-asset__meta">
        <span className="xp-card__id">{item.id}</span>
        <strong className="xp-asset__name">{item.name}</strong>
        <code className="xp-asset__path">{item.rel}</code>
        <p className="xp-asset__tags">
          <span>{formatKb(item.bytes)}</span>
          <span className="xp-tag" data-git={item.git}>
            {item.git}
          </span>
          {item.outside ? <span className="xp-tag" data-outside>fuera de carpeta</span> : null}
        </p>
      </div>
    </article>
  );
}
