import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Minimal config: no R2 incremental cache yet. The site is SSG/static-first, so
// the in-memory cache is sufficient for the smoke deploy. Add R2 (and the
// NEXT_INC_CACHE_R2_BUCKET binding in wrangler.jsonc) only when ISR is needed.
export default defineCloudflareConfig({});