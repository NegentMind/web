import type { MetadataRoute } from "next";
import { LOCALES } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";
import { hrefFor, PUBLIC_PAGES, type PageId } from "@/lib/site-routes";

/**
 * Resolves the single `<lastmod>` value reported for every URL.
 *
 * The sitemap is prerendered at build time, so this runs once per build
 * instead of once per request: a `lastmod` that moves on every crawl is a
 * signal Google learns to ignore. `NEXT_PUBLIC_BUILD_DATE` (ISO 8601) pins
 * the deploy date when the platform knows it better than the compile moment.
 * A malformed value throws instead of silently shipping a wrong date.
 */
function resolveLastModified(raw: string | undefined): Date {
  if (!raw) return new Date();
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(
      `NEXT_PUBLIC_BUILD_DATE is not a valid ISO 8601 date: "${raw}". Fix the deploy environment or unset the variable.`,
    );
  }
  return parsed;
}

/** Single source of `<lastmod>` for this build. */
export const SITE_LAST_MODIFIED: Date = resolveLastModified(
  process.env.NEXT_PUBLIC_BUILD_DATE,
);

/**
 * Relative weight by what actually matters to a visitor: entry point, the
 * flagship product, then the catalogue, the lab and the collaboration page.
 * Google ignores `priority`; Bing and Yandex still read it.
 */
const PRIORITY: Record<PageId, number> = {
  home: 1,
  vantadb: 0.9,
  projects: 0.8,
  about: 0.7,
  contribute: 0.6,
};

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.flatMap((page) => {
    const languages = Object.fromEntries(
      LOCALES.map((lang) => [lang, new URL(hrefFor(lang, page), SITE_URL).href]),
    );

    return LOCALES.map((lang) => ({
      url: new URL(hrefFor(lang, page), SITE_URL).href,
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: "monthly" as const,
      priority: PRIORITY[page],
      alternates: {
        languages: {
          ...languages,
          "x-default": new URL(hrefFor("en", page), SITE_URL).href,
        },
      },
    }));
  });
}
