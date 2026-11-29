import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // Static-prerendered pages can't vary a nonce per request, so script-src
  // keeps 'unsafe-inline' for the SSG bootstrap; the CSP still blocks every
  // external script/style/media origin, framing, and form exfiltration.
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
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
  // Cloudflare Workers (OpenNext) has no built-in Next image optimizer; enabling
  // it would require the Cloudflare Images binding, which serves from a different
  // origin and would break the `img-src 'self'` CSP above. The hero poster is
  // already a pre-optimized .webp, so serving it unoptimized is the correct call
  // for now. Revisit only if more <Image> usage needs responsive optimization.
  images: {
    unoptimized: true,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
