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
 * Usage: npm run gen:images
 */
import { stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCE = path.join("public", "brand", "orbital-poster.webp");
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
  for (const format of FORMATS) {
    for (const width of WIDTHS) {
      const target = path.join(
        "public",
        "brand",
        `orbital-poster-${width}.${format.ext}`,
      );
      const info = await format
        .encode(
          sharp(SOURCE).resize({
            width,
            withoutEnlargement: true,
            fit: "inside",
          }),
        )
        .toFile(target);
      if (info.width !== width) {
        throw new Error(
          `${target} came out at ${info.width}px; ${SOURCE} is ${sourceWidth}px wide and cannot be upscaled.`,
        );
      }
      rows.push({
        file: path.basename(target),
        width: `${info.width}x${info.height}`,
        bytes: info.size,
      });
    }
  }

  const nameWidth = Math.max(...rows.map((row) => row.file.length));
  for (const row of rows) {
    console.log(
      `${row.file.padEnd(nameWidth)}  ${row.width.padEnd(9)}  ${kib(row.bytes)}`,
    );
  }
  console.log(`source ${path.basename(SOURCE)}  ${kib(source.size)}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
