import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // `preload` retirado (antes: "max-age=63072000; includeSubDomains; preload").
  // La preload list de HSTS es prácticamente irreversible: exige que todo
  // subdominio, presente y futuro, sirva solo HTTPS, y su retirada tarda meses.
  // negentmind.com tendrá subdominios y la solicitud nunca se envió a
  // hstspreload.org, así que el token solo añadía riesgo sin beneficio.
  // `includeSubDomains` se mantiene: apex y subdominios son HTTPS-only.
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
  // Static-prerendered pages can't vary a nonce per request, so script-src
  // keeps 'unsafe-inline' for the SSG bootstrap; the CSP still blocks every
  // external script/style/media origin, framing, and form exfiltration.
  //
  // 'unsafe-eval' is dev-only: webpack's eval-based source maps wrap every
  // module in `eval(...)`, so a strict script-src makes the dev bundle throw
  // `EvalError` before React runs and the page never hydrates — no state, no
  // interactions, no animations. The production build has no eval, so the
  // strict policy is what ships.
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      isDev ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'" : "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self'",
      "connect-src 'self'",
      "worker-src 'self'",
      "object-src 'none'",
      "base-uri 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Producción servía `x-powered-by: Next.js`: huella de stack innecesaria.
  poweredByHeader: false,
  // Cloudflare Workers (OpenNext) has no built-in Next image optimizer; enabling
  // it would require the Cloudflare Images binding, which serves from a different
  // origin and would break the `img-src 'self'` CSP above. The hero poster is
  // already a pre-optimized .webp, so serving it unoptimized is the correct call
  // for now. Revisit only if more <Image> usage needs responsive optimization.
  images: {
    unoptimized: true,
  },
  experimental: {
    /*
     * Barrel optimization (Next's `next-barrel-loader`).
     *
     * - `radix-ui`: el paquete unificado SÍ es reescribible. Su barrel
     *   `dist/index.mjs` reexporta espacios de nombres (`import * as Slot from
     *   "@radix-ui/react-slot"; export { Slot }`) y expone subrutas por el mapa
     *   `"./*" → dist/*.mjs`. Verificado con el transform de SWC del propio Next:
     *   el mapa de exports devuelve `["Slot","@radix-ui/react-slot","*"]`, que el
     *   loader emite como `export * as Slot from "@radix-ui/react-slot"` — el
     *   mismo namespace que consume `components/ui/button.tsx` (`Slot.Root`).
     *   Los tres imports actuales (`Slot`, `Label`, `Dialog`) evitan arrastrar
     *   el barrel completo de ~40 primitivas.
     * - `lucide-react`: ya está en la lista por defecto de Next 15.5 (el Set de
     *   config-shared lo deduplica); se declara para dejar la intención explícita.
     * - `motion`: hoy es un no-op. SWC casa el especificador exacto y el código
     *   solo importa `motion/react`, así que el barrel del paquete raíz nunca se
     *   resuelve. Se mantiene por si algún día se importa desde la raíz.
     */
    optimizePackageImports: ["radix-ui", "lucide-react", "motion"],
    /*
     * `globalNotFound` se probó y se retiró: con el flag activo Next descarta
     * los layouts para `_not-found` y el runtime (`next start` y el Worker)
     * respondía con el documento `__next_error__` vacío — status 404 correcto,
     * cuerpo en blanco. El prerender sí contenía la página con marca, así que
     * el fallo es de resolución en runtime, no del componente. Sin el flag,
     * `notFound()` resuelve al `not-found.tsx` más cercano dentro del layout
     * del locale, que es lo que se sirve.
     */
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
