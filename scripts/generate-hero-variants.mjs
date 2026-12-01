#!/usr/bin/env node
/**
 * Regenerates the responsive hero poster variants.
 *
 * `next.config.ts` pins `images.unoptimized: true` so the strict
 * `img-src 'self'` CSP keeps working, which means `next/image` emits no
 * `srcset`: every viewport downloaded the full 1920x1080 frame (676 KB). The
 * hero is the LCP on the home page, so the breakpoints are pre-generated here
 * instead of at request time.
 *
 * The poster is decorative art behind a shade gradient, so 960 px is accepted
 * as the ceiling on phones and AVIF is allowed to trade fidelity for bytes.
 *
 * Filenames carry a content hash. `/brand/*` is cached for 30 days, so a fixed
 * name would keep serving stale art for a month after a design change; with the
 * hash the file is immutable and a new artwork is picked up on first load.
 * `lib/generated/poster-variants.json` is the manifest the component reads, so
 * the `<source>` list, the `<img>` fallback and the preload cannot drift.
 *
 * Usage: npm run gen:images
 */
import { createHash } from "node:crypto";
import { mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCE = path.join("public", "brand", "orbital-poster.webp");
const BRAND_DIR = path.join("public", "brand");
const MANIFEST = path.join("lib", "generated", "poster-variants.json");
const WIDTHS = [480, 960, 1440];
const FORMATS = [
  {
    ext: "avif",
    encode: (image) =>
      image.avif({ quality: 58, effort: 6, chromaSubsampling: "4:2:0" }),
  },
  {
    ext: "webp",
    encode: (image) => image.webp({ quality: 80, effort: 6, smartSubsample: true }),
  },
];

const kib = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

const contentHash = (buffer) =>
  createHash("sha256").update(buffer).digest("hex").slice(0, 8);

/** Removes hashed variants from previous runs so the folder cannot accumulate
 *  one orphan set per artwork change. */
async function pruneStale(names) {
  const keep = new Set(names);
  const entries = await readdir(BRAND_DIR).catch(() => []);
  const stale = entries.filter(
    (name) =>
      /^orbital-poster-\d+\.[0-9a-f]{8}\.(avif|webp)$/.test(name) &&
      !keep.has(name),
  );
  for (const name of stale) await rm(path.join(BRAND_DIR, name));
  return stale;
}

async function main() {
  const source = await stat(SOURCE).catch(() => null);
  if (!source) {
    throw new Error(
      `Missing ${SOURCE}. Run the command from the repository root (web/).`,
    );
  }

  const { width: sourceWidth, height: sourceHeight } = await sharp(SOURCE).metadata();
  if (!sourceWidth || !sourceHeight) {
    throw new Error(`${SOURCE} has no readable dimensions.`);
  }

  const rows = [];
  const manifest = { widths: WIDTHS, files: {} };

  for (const format of FORMATS) {
    for (const width of WIDTHS) {
      const encoded = await format
        .encode(
          sharp(SOURCE).resize({
            width,
            withoutEnlargement: true,
            fit: "inside",
          }),
        )
        .toBuffer({ resolveWithObject: true });

      if (encoded.info.width !== width) {
        throw new Error(
          `orbital-poster-${width}.${format.ext} came out at ${encoded.info.width}px; ${SOURCE} is ${sourceWidth}px wide and cannot be upscaled.`,
        );
      }

      const file = `orbital-poster-${width}.${contentHash(encoded.data)}.${format.ext}`;
      await writeFile(path.join(BRAND_DIR, file), encoded.data);
      manifest.files[width] ??= {};
      manifest.files[width][format.ext] = file;

      rows.push({
        file,
        width: `${encoded.info.width}x${encoded.info.height}`,
        bytes: encoded.data.length,
      });
    }
  }

  await mkdir(path.dirname(MANIFEST), { recursive: true });
  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  const pruned = await pruneStale(rows.map((row) => row.file));

  const nameWidth = Math.max(...rows.map((row) => row.file.length));
  for (const row of rows) {
    console.log(
      `${row.file.padEnd(nameWidth)}  ${row.width.padEnd(9)}  ${kib(row.bytes)}`,
    );
  }
  console.log(`source   ${path.basename(SOURCE)}  ${kib(source.size)}`);
  console.log(`manifest ${MANIFEST}`);
  if (pruned.length) console.log(`pruned   ${pruned.length} stale variant(s)`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
