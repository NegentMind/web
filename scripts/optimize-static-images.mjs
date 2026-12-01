#!/usr/bin/env node
/**
 * One-shot palette pass over the two oversized static PNGs.
 *
 * Both are smooth iridescent gradients with grain, which is the worst case for
 * PNG: `og.png` shipped 1.2 MB for 1200x630 and `orbital-banner.png` 2.1 MB for
 * 2400x800. A 256-colour palette with error diffusion plus a 0.6 px pre-blur
 * (the grain is what costs the bytes; the gradients stay smooth) brings them
 * under budget without touching either file name, so every reference in
 * `lib/marketing-metadata.ts` and `lib/content/design-system-inventory.ts`
 * keeps resolving. `/og.png` has to stay PNG: social card scrapers do not all
 * accept WebP.
 *
 * Usage: node scripts/optimize-static-images.mjs
 *
 * The pass is lossy, so the script refuses to run on a file that is already
 * within budget: re-running would blur an already-blurred image. Restore the
 * pristine asset from git before running it again.
 */
import { readFile, stat, writeFile } from "node:fs/promises";
import sharp from "sharp";

const TARGETS = [
  { file: "public/og.png", budgetBytes: 300 * 1024 },
  { file: "public/brand/orbital-banner.png", budgetBytes: 400 * 1024 },
];

const ENCODE = {
  palette: true,
  quality: 85,
  dither: 0.8,
  effort: 10,
};
const PRE_BLUR = 0.6;

const kib = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

async function main() {
  for (const target of TARGETS) {
    const before = await stat(target.file).catch(() => null);
    if (!before) throw new Error(`Missing ${target.file}.`);
    if (before.size <= target.budgetBytes) {
      console.log(
        `${target.file}: ${kib(before.size)} already within budget; skipped. Restore the pristine file from git before re-running (the pass is lossy).`,
      );
      continue;
    }

    const { data, info } = await sharp(target.file)
      .blur(PRE_BLUR)
      .png(ENCODE)
      .toBuffer({ resolveWithObject: true });
    await writeFile(target.file, data);

    const after = await readFile(target.file);
    if (after.byteLength > target.budgetBytes) {
      throw new Error(
        `${target.file} still weighs ${kib(after.byteLength)} (budget ${kib(target.budgetBytes)}). Lower ENCODE.quality or PRE_BLUR before shipping.`,
      );
    }
    console.log(
      `${target.file}: ${kib(before.size)} -> ${kib(after.byteLength)} (${info.width}x${info.height}, ${info.channels} channels)`,
    );
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
