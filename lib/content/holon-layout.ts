/*
 * Holon geometry and tones — plain data, no `"use client"`.
 *
 * These lived inside `components/nm/v2/holon-field.tsx`, a client module, so a
 * Server Component could not read them: importing a value from a `"use client"`
 * file yields a client reference, not the number. That forced two call sites to
 * hardcode the VantaDB seat as `selected={9}`, which would diverge silently if
 * the layout changed. Keeping the data here lets the server derive the index.
 */

/** Spectrum token names — the base scene stays monochrome; only the
 *  selected holon is tinted with its assigned hue. VantaDB carries
 *  "silver": a bright neutral, not one of the six vision hues, so the
 *  built piece reads as material rather than spectrum. */
export const HOLON_TONES = [
  "teal",
  "violet",
  "amber",
  "blue",
  "rose",
  "ice",
  "violet",
  "teal",
  "amber",
  "silver",
] as const;

/** Normalized seats (0..1); `r` is a fraction of the frame on each axis —
 *  cells are ellipses in screen space, like the mother membrane.
 *  The tenth seat is VantaDB: smaller, solid-membraned, grazing Cardinal's
 *  context/memory zone without becoming a subset of it. */
export const HOLON_LAYOUT = [
  { x: 0.5, y: 0.185, r: 0.13 },
  { x: 0.715, y: 0.255, r: 0.12 },
  { x: 0.818, y: 0.452, r: 0.14 },
  { x: 0.79, y: 0.672, r: 0.128 },
  { x: 0.618, y: 0.8, r: 0.142 },
  { x: 0.382, y: 0.8, r: 0.128 },
  { x: 0.21, y: 0.672, r: 0.135 },
  { x: 0.182, y: 0.452, r: 0.13 },
  { x: 0.285, y: 0.255, r: 0.118 },
  { x: 0.585, y: 0.35, r: 0.07 },
] as const;

/** The built piece sits last in the layout — its seat index in the
 *  explorer is `copy.items.length` (the nine vision holons come first). */
export const VANTA_INDEX = HOLON_LAYOUT.length - 1;

export type HolonTone = (typeof HOLON_TONES)[number];

/** Seat lookup that can never return an out-of-range index. The explorer's
 *  seats are `copy.items.length + 1` and must equal HOLON_LAYOUT.length; that
 *  coupling used to live only in a comment, so a divergence silently painted a
 *  different holon than the one `aria-checked` announced (undefined tone,
 *  wrong art, no error). Out-of-range requests clamp to the nearest valid seat
 *  and are reported: the frame stays coherent, the bug does not stay silent. */
export function resolveSeat(requested: number): number {
  if (
    Number.isInteger(requested) &&
    requested >= 0 &&
    requested < HOLON_LAYOUT.length
  ) {
    return requested;
  }
  const clamped = Number.isFinite(requested)
    ? Math.min(VANTA_INDEX, Math.max(0, Math.trunc(requested)))
    : VANTA_INDEX;
  console.error(
    `Orbital HolonField: holon seat ${String(requested)} is outside HOLON_LAYOUT (0–${VANTA_INDEX}); clamped to ${clamped}. Keep home.holons.items (${VANTA_INDEX} items), HOLON_LAYOUT and the .nm2-holon-explorer__module-seat--N rules in orbital-home.css in sync.`,
  );
  return clamped;
}
