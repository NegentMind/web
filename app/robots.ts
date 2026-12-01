import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * `Host` (Yandex) expects a bare hostname, not an origin: sending
 * "https://negentmind.com" makes the directive invalid. `.host` keeps the
 * port when the origin carries a non-default one.
 */
const CANONICAL_HOST = new URL(SITE_URL).host;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          // The component gallery only renders with NODE_ENV=development, but
          // the deployed route still answers (as a soft 404). Defense in depth.
          "/design-system",
          // The route is locale-prefixed (/en/design-system), so the bare
          // "/design-system" prefix above matches nothing on its own.
          "/*/design-system",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: CANONICAL_HOST,
  };
}
