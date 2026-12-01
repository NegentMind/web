import { NextResponse, type NextRequest } from "next/server";
import { isLocale } from "@/lib/i18n";

const APEX = "negentmind.com";
const DEFAULT_LOCALE = "en";

/*
 * 1. Canonical host: `www.negentmind.com` → `negentmind.com` (301), preserving
 *    path and query. Keeps a single origin for SEO (sitemap/canonical use apex).
 * 2. Locale negotiation for the bare root: `/` → `/es` when the browser's
 *    primary Accept-Language is Spanish, else `/en`.
 * 3. Unknown root segment: `/foo` (no locale) is rewritten to `/en/foo` so the
 *    `[lang]/[...rest]` catch-all answers with the branded 404 inside the
 *    locale shell. Without the rewrite Next matches `[lang]="foo"`, the layout
 *    calls notFound() from the root layout, and the response falls back to
 *    Next's builtin document — unbranded and without `lang`.
 *    Static assets are excluded by requiring a dotless last segment, so
 *    `/brand/*.webp`, `/fonts/*.woff2`, `/robots.txt`, `/llms.txt` and
 *    `/manifest.webmanifest` keep reaching the asset layer.
 */
export function middleware(req: NextRequest) {
  const url = new URL(req.url);
  const host = (req.headers.get("host") ?? "").toLowerCase();

  if (host === `www.${APEX}`) {
    url.host = APEX;
    return NextResponse.redirect(url, 301);
  }

  if (url.pathname === "/") {
    const primary = (req.headers.get("accept-language") ?? "")
      .split(",")[0]
      .trim()
      .toLowerCase();
    const locale = primary.startsWith("es") ? "es" : "en";
    const res = NextResponse.redirect(new URL(`/${locale}`, req.url));
    // The redirect varies on the request language: without Vary a shared
    // cache could pin every visitor to whichever locale was cached first.
    res.headers.set("Vary", "Accept-Language");
    return res;
  }

  const segments = url.pathname.split("/");
  const first = segments[1] ?? "";
  const last = segments[segments.length - 1] ?? "";

  if (first && !isLocale(first) && !last.includes(".")) {
    return NextResponse.rewrite(new URL(`/${DEFAULT_LOCALE}${url.pathname}`, req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/((?!api|_next/static|_next/image|favicon.ico).*)",
};