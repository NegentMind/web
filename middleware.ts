import { NextResponse, type NextRequest } from "next/server";
import { isLocale } from "@/lib/i18n";

const DEFAULT_LOCALE = "en";

/*
 * Matcher scope is deliberately narrow. Every path the middleware matches is a
 * path that has to enter the Worker, so matching everything defeated the whole
 * point of a prerendered site: every visit rendered instead of serving static
 * HTML (`x-nextjs-cache: MISS`).
 *
 * Matched:
 *   - `/`            locale negotiation.
 *   - unknown roots  `/foo`, `/EN`, `/blog` → rewritten into the default locale
 *                    so the `[lang]/[...rest]` catch-all answers with the
 *                    branded 404. Without the rewrite Next matches `[lang]`,
 *                    the layout calls notFound() from the root layout, and the
 *                    response falls back to Next's builtin document.
 *
 * Not matched (served straight from the prerendered output / asset layer):
 *   - `/en`, `/es` and every page under them.
 *   - `/api`, `/_next/*`, `favicon.ico`.
 *   - anything whose last segment contains a dot (`/robots.txt`, `/og.png`,
 *     `/manifest.webmanifest`, `/brand/*.avif`, `/fonts/*.woff2`).
 *
 * The `www` → apex 301 does NOT live here anymore: it would need to match every
 * path again. It belongs to a Cloudflare Redirect Rule on the zone
 * (`www.negentmind.com/*` → `https://negentmind.com/$1`, 301, preserve query).
 */
export function middleware(req: NextRequest) {
  const url = new URL(req.url);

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

  if (first && !isLocale(first)) {
    return NextResponse.rewrite(
      new URL(`/${DEFAULT_LOCALE}${url.pathname}`, req.url),
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/((?!api|_next/static|_next/image|favicon.ico|en|es|.*\\..*).*)",
  ],
};
