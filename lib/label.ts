/**
 * Shipping-label helpers shared by the HTML label and the share image.
 * Pure functions.
 */

/**
 * Decorative barcode bars derived from a string (FNV-1a stream). Not a real
 * symbology and not scannable: it is drawn from the release's own data so
 * every label is visibly different. Always aria-hidden.
 */
export function barcode(seed: string, bars = 34): number[] {
  let h = 0x811c9dc5;
  const out: number[] = [];
  for (let i = 0; i < bars; i++) {
    const ch = seed.charCodeAt(i % Math.max(seed.length, 1)) || 0;
    h ^= ch + i;
    h = Math.imul(h, 0x01000193) >>> 0;
    out.push(1 + (h % 3)); // widths 1–3
  }
  return out;
}

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

/** "16 DEC 2026", in UTC so server and image agree. */
export function shipDate(d: Date): string {
  return `${String(d.getUTCDate()).padStart(2, "0")} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** Count list items, or non-empty lines, as the label's "contents". */
export function contentsCount(description: string): number {
  const lines = description.split("\n").map((l) => l.trim()).filter(Boolean);
  const bullets = lines.filter((l) => /^[-*•]\s+/.test(l)).length;
  return bullets || lines.length;
}

/** A pseudo tracking number: PN-<noteId padded>-<version digits>. */
export function trackingNumber(noteId: number, version: string): string {
  return `PN-${String(noteId).padStart(5, "0")}-${version.replace(/[^0-9]/g, "").slice(0, 6) || "0"}`;
}

/** True when a release shipped within the last few seconds (stamp motion). */
export function shippedJustNow(publishedAt: Date | null, windowMs = 8000): boolean {
  return publishedAt !== null && Date.now() - publishedAt.getTime() < windowMs;
}
