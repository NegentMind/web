import { NextResponse, type NextRequest } from "next/server";

const APEX = "negentmind.com";

/*
 * 1. Canonical host: `www.negentmind.com` → `negentmind.com` (301), preserving
 *    path and query. Keeps a single origin for SEO (sitemap/canonical use apex).
 * 2. Locale negotiation for the bare root: `/` → `/es` when the browser's
 *    primary Accept-Language is Spanish, else `/en`. All other paths pass
 *    through untouched.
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

  return NextResponse.next();
}

export const config = {
  matcher: "/((?!api|_next/static|_next/image|favicon.ico).*)",
};