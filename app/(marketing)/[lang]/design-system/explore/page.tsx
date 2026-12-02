import { notFound } from "next/navigation";
import {
  ArchiveCard,
  HeroCard,
  MarkCard,
  WordmarkCard,
  formatKb,
} from "@/components/nm/v2/lab/explore-cards";
import { scanArchive } from "@/components/nm/v2/lab/archive-scan";
import {
  PREVIOUS_HEROES,
  PREVIOUS_MARKS,
  PREVIOUS_WORDMARKS,
} from "@/components/nm/v2/lab/previous-rounds";
import { HEROES, LOCKUPS, MARKS, WORDMARKS } from "@/components/nm/v2/lab/registry";
import { getSiteCopy } from "@/lib/content";
import { isLocale } from "@/lib/i18n";

/*
 * Dev-only identity exploration gallery: new candidates (registry arrays),
 * rejected rounds and an inventory of every generated image/video in the
 * workspace. 404s outside development.
 */

const SECTIONS = [
  { id: "isotipos", index: "01", title: "Isotipos" },
  { id: "wordmarks", index: "02", title: "Wordmarks" },
  { id: "lockups", index: "03", title: "Lockups" },
  { id: "heroes", index: "04", title: "Heroes" },
  { id: "previas", index: "05", title: "Rondas anteriores" },
  { id: "archivo", index: "06", title: "Archivo" },
] as const;

function Pending() {
  return <p className="xp-pending">Pendiente</p>;
}

export default async function ExplorePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const hero = getSiteCopy(lang).hero;
  const groups = scanArchive();
  const total = groups.reduce((sum, group) => sum + group.items.length, 0);
  const untracked = groups
    .flatMap((group) => group.items)
    .filter((item) => item.git === "untracked").length;

  return (
    <main className="xp">
      <header className="xp__intro">
        <p className="nm2-label">Specimen interno · dev</p>
        <h1 className="xp__title">Explorar identidad</h1>
        <nav className="xp__nav" aria-label="Secciones">
          {SECTIONS.map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              <span>{section.index}</span> {section.title}
            </a>
          ))}
        </nav>
      </header>

      <section className="xp__section" id="isotipos">
        <h2 className="xp__heading">
          <span>01</span> Isotipos
        </h2>
        {MARKS.length === 0 ? <Pending /> : null}
        <div className="xp__list">
          {MARKS.map((entry) => (
            <MarkCard key={entry.id} entry={entry} />
          ))}
        </div>
      </section>

      <section className="xp__section" id="wordmarks">
        <h2 className="xp__heading">
          <span>02</span> Wordmarks
        </h2>
        {WORDMARKS.length === 0 ? <Pending /> : null}
        <div className="xp__list">
          {WORDMARKS.map((entry) => (
            <WordmarkCard key={entry.id} entry={entry} />
          ))}
        </div>
      </section>

      <section className="xp__section" id="lockups">
        <h2 className="xp__heading">
          <span>03</span> Lockups
        </h2>
        {LOCKUPS.length === 0 ? <Pending /> : null}
        <div className="xp__list">
          {LOCKUPS.map((entry) => (
            <WordmarkCard key={entry.id} entry={entry} />
          ))}
        </div>
      </section>

      <section className="xp__section" id="heroes">
        <h2 className="xp__heading">
          <span>04</span> Heroes
        </h2>
        {HEROES.length === 0 ? <Pending /> : null}
        <div className="xp__list">
          {HEROES.map((entry) => (
            <HeroCard key={entry.id} entry={entry} lang={lang} hero={hero} />
          ))}
        </div>
      </section>

      <section className="xp__section" id="previas">
        <h2 className="xp__heading">
          <span>05</span> Rondas anteriores
        </h2>
        <h3 className="xp__subheading">Isotipos · {PREVIOUS_MARKS.length}</h3>
        <div className="xp__list">
          {PREVIOUS_MARKS.map((entry) => (
            <MarkCard key={entry.id} entry={entry} status="Rechazada" />
          ))}
        </div>
        <h3 className="xp__subheading">Wordmarks · {PREVIOUS_WORDMARKS.length}</h3>
        <div className="xp__list">
          {PREVIOUS_WORDMARKS.map((entry) => (
            <WordmarkCard key={entry.id} entry={entry} status="Rechazada" />
          ))}
        </div>
        <h3 className="xp__subheading">Heroes · {PREVIOUS_HEROES.length}</h3>
        <div className="xp__list">
          {PREVIOUS_HEROES.map((entry) => (
            <HeroCard key={entry.id} entry={entry} lang={lang} hero={hero} status="Rechazada" />
          ))}
        </div>
      </section>

      <section className="xp__section" id="archivo">
        <h2 className="xp__heading">
          <span>06</span> Archivo
        </h2>
        <p className="xp__note">
          {total} archivos · {untracked} sin versionar (borrarlos es irreversible).
        </p>
        {groups.map((group) => (
          <div className="xp-group" key={`${group.outside}:${group.folder}`}>
            <h3 className="xp__subheading">
              {group.outside ? "Fuera de carpeta · " : ""}
              <code>{group.folder}</code>
              <span className="xp-group__count">
                {group.items.length} · {formatKb(group.bytes)}
              </span>
            </h3>
            <div className="xp-assets">
              {group.items.map((item) => (
                <ArchiveCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
