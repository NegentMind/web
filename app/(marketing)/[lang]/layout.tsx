import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { JsonLd, siteGraph } from "@/components/nm/v2/json-ld";
import { MotionProvider } from "@/components/nm/v2/motion-provider";
import { SiteHeader } from "@/components/nm/v2/site-header";
import { SiteFooter } from "@/components/nm/v2/site-footer";
import { PointerFeedback } from "@/components/nm/v2/pointer-feedback";
import { SmoothScroll } from "@/components/nm/v2/smooth-scroll";
import { ViewportFade } from "@/components/nm/v2/viewport-fade";
import { getSiteCopy } from "@/lib/content";
import { fontVarsV2 } from "@/lib/fonts";
import { isLocale, LOCALES } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";
import "@/app/orbital.css";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

/*
 * Document metadata shared by every marketing route.
 *
 * Per-page values (title, description, canonical, OG/Twitter copy) live in
 * lib/marketing-metadata.ts and win over these: Next resolves each key per
 * segment, and a page-level `twitter` / `icons` / `robots` object replaces the
 * inherited one instead of merging into it. What is declared here is the
 * baseline for the routes that ship no metadata of their own (the locale 404)
 * plus the document-level files that Next cannot auto-detect outside `app/`
 * (apple-touch-icon lives in public/).
 */
export const metadata: Metadata = {
  // Absolute base for every relative URL below and in child segments, so the
  // canonical origin is never written by hand (single source: lib/site).
  metadataBase: new URL(SITE_URL),
  // No `title.template` here on purpose. Every page title already ships the
  // "— NEGENT MIND" suffix from lib/content/{en,es}.ts, and Next's template is
  // applied per segment only when the layout is not the leaf one
  // (resolve-metadata.js: `i < metadataItems.length - 2`): with this route tree
  // it would double the suffix on /projects, /about, /contribute and
  // /projects/vantadb while never reaching the home page. The suffix belongs to
  // the copy files until those titles are normalised in one place.
  // `absolute` (not `default`, which the type forces to be paired with a
  // template) is the fallback for routes that declare no title of their own —
  // the locale 404 — which otherwise emit no <title> at all.
  title: { absolute: "NEGENT MIND" },
  manifest: "/manifest.webmanifest",
  icons: {
    // Next only auto-detects `apple-icon` from `app/`; this file lives in
    // public/, so the <link rel="apple-touch-icon"> has to be declared.
    apple: [
      {
        url: "/apple-touch-icon.png",
        type: "image/png",
        sizes: "180x180",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
  },
  twitter: {
    card: "summary_large_image",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "NEGENT MIND" }],
  },
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  // Unknown first segment (e.g. /foo): there is no locale to render, so answer
  // with a real 404. The previous `redirect("/")` made every unknown slug look
  // like a live page (307 → / → /en → 200) and no 404 was ever served.
  if (!isLocale(lang)) notFound();
  const copy = getSiteCopy(lang);
  return (
    <html lang={lang} className={fontVarsV2} data-headings="sans" suppressHydrationWarning>
      <body className="nm2-site">
        {/* Pre-hydration heading-mode restore: the lab persists
            orbitalHeadings in localStorage (nm2-transition-lab) but only
            mirrors it on <html> after hydration — headings painted in the
            SSR default, then visibly swapped fonts seconds later. This
            synchronous script applies the stored opt-in before first paint.
            Outfit is the shipped default (Notion · Marca: Orbital is the
            wordmark lettering, titles are Outfit), so the script only
            escalates to "orbital" on an explicit true. Keep in sync with
            transition-lab.tsx STORAGE_KEY. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var s=JSON.parse(localStorage.getItem("nm2-transition-lab"));if(s&&s.version>=2&&s.composition&&s.composition.orbitalHeadings===true)document.documentElement.dataset.headings="orbital"}catch(e){}`,
          }}
        />
        {/* No manual preloads live here: next/font emits its own preload for
            every hashed woff2 it serves, and the hero no longer ships a
            poster image — its field is drawn in CSS. */}
        {/* Organization + WebSite structured data for search engines and
            LLM crawlers; emitted on every marketing route, deduplicated by
            parsers on @type. */}
        {/* Site identity as one @graph: Organization and WebSite carry stable
            @ids (#organization, #website) so other blocks reference them
            instead of duplicating them. */}
        <JsonLd data={siteGraph()} />
        <MotionProvider>
          <SiteHeader lang={lang} copy={copy.nav} />
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter lang={lang} nav={copy.nav} copy={copy.footer} motionCopy={copy.hero} />
          <ViewportFade />
          <PointerFeedback />
          <SmoothScroll />
          {process.env.NODE_ENV === "development" && (
            <nav className="nm2-dev-gallery" aria-label={copy.common.gallery}>
              <Link href={`/${lang}/design-system`}>{copy.common.gallery}</Link>
            </nav>
          )}
        </MotionProvider>
      </body>
    </html>
  );
}
