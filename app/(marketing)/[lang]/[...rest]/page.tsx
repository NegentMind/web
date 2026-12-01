import { notFound } from "next/navigation";

/*
 * Catch-all for unknown slugs under a valid locale.
 *
 * Without it, `/en/<anything>` had no route to match and the request never
 * reached a page component: the segment resolved to the locale shell and the
 * response was a soft 404 (200 + shell). Matching every remaining path here and
 * throwing `notFound()` gives the request a real 404 status and renders the
 * branded `[lang]/not-found.tsx` inside the locale shell.
 *
 * It does not shadow the real routes: a static segment (`projects`, `about`,
 * `contribute`, `design-system`, `design-system/art`) always wins over a
 * dynamic catch-all at the same level, and `/foo` (one segment) is still
 * handled by the invalid-locale guard in `[lang]/layout.tsx`.
 */
export default function UnknownRoute(): never {
  return notFound();
}
