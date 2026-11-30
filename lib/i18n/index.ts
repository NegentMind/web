/*
 * Locale contract of the live site (`LOCALES`, `isLocale`, `Locale`).
 * The copy served by the site lives in `lib/content/{es,en}.ts`.
 */

export const LOCALES = ["en", "es"] as const;
export type Locale = (typeof LOCALES)[number];

export function isLocale(v: string): v is Locale {
  return (LOCALES as readonly string[]).includes(v);
}