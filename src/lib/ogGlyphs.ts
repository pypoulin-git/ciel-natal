// Glyphs for the generated share images (next/og).
//
// The image renderer only knows its bundled font: ✦ ✧ ☉ came out as crossed
// boxes, and ♈…♓ as colour emoji (QA 2026-11). These are the site's own line
// glyphs (same paths as components/AstroIcons) as SVG data URIs, which the
// renderer draws reliably through <img>.

const SIGN_PATHS: string[] = [
  '<path d="M6 20 C6 12, 6 8, 12 4 C18 8, 18 12, 18 20"/><line x1="12" y1="4" x2="12" y2="14"/>',
  '<circle cx="12" cy="15" r="5"/><path d="M7 10 C4 6, 6 3, 9 5"/><path d="M17 10 C20 6, 18 3, 15 5"/>',
  '<line x1="8" y1="4" x2="8" y2="20"/><line x1="16" y1="4" x2="16" y2="20"/><path d="M5 5 C8 7, 16 7, 19 5"/><path d="M5 19 C8 17, 16 17, 19 19"/>',
  '<path d="M18 8 A5 5 0 0 0 8 8"/><circle cx="18" cy="8" r="2.5"/><path d="M6 16 A5 5 0 0 0 16 16"/><circle cx="6" cy="16" r="2.5"/>',
  '<circle cx="9" cy="9" r="4"/><path d="M13 9 C16 9, 18 12, 18 15 C18 18, 16 20, 13 20"/>',
  '<path d="M4 18 L4 8 C4 6, 8 6, 8 8 L8 18"/><path d="M8 8 C8 6, 12 6, 12 8 L12 18"/><path d="M12 8 C12 6, 16 6, 16 8 L16 14 C16 17, 20 17, 20 14"/><line x1="18" y1="12" x2="20" y2="18"/>',
  '<line x1="4" y1="18" x2="20" y2="18"/><path d="M4 13 C4 9, 12 9, 12 13"/><path d="M12 13 C12 9, 20 9, 20 13"/><line x1="12" y1="13" x2="12" y2="18"/>',
  '<path d="M4 18 L4 8 C4 6, 8 6, 8 8 L8 18"/><path d="M8 8 C8 6, 12 6, 12 8 L12 18"/><path d="M12 8 C12 6, 16 6, 16 8 L16 18 L20 14"/><line x1="16" y1="18" x2="20" y2="18"/>',
  '<line x1="5" y1="19" x2="19" y2="5"/><polyline points="13,5 19,5 19,11"/><line x1="8" y1="12" x2="12" y2="16"/>',
  '<path d="M5 12 C5 6, 10 4, 12 8 L12 16 C12 20, 18 20, 18 16 C18 13, 20 12, 20 14"/><circle cx="18" cy="18" r="2"/>',
  '<path d="M4 10 C6 8, 8 12, 10 10 C12 8, 14 12, 16 10 C18 8, 20 12, 20 10"/><path d="M4 16 C6 14, 8 18, 10 16 C12 14, 14 18, 16 16 C18 14, 20 18, 20 16"/>',
  '<path d="M7 4 C3 8, 3 16, 7 20"/><path d="M17 4 C21 8, 21 16, 17 20"/><line x1="4" y1="12" x2="20" y2="12"/>',
];

/** Internal sign keys (accent-free, lowercase) in zodiac order. */
export const SIGN_KEYS = [
  "belier", "taureau", "gemeaux", "cancer", "lion", "vierge",
  "balance", "scorpion", "sagittaire", "capricorne", "verseau", "poissons",
];
const EN_KEYS = [
  "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
];

/** Sign index from a display or key name, FR or EN, with or without accents. */
export function signIndex(name: string): number {
  const k = name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const fr = SIGN_KEYS.indexOf(k);
  return fr >= 0 ? fr : EN_KEYS.indexOf(k);
}

function uri(inner: string, color: string, stroke = true): string {
  const attrs = stroke
    ? `fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`
    : `fill="${color}"`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${attrs}>${inner}</svg>`,
  )}`;
}

export function signGlyph(index: number, color: string): string | null {
  const p = SIGN_PATHS[index];
  return p ? uri(p, color) : null;
}

/** Four-pointed star, filled (replaces ✦ / ✧). */
export function starGlyph(color: string): string {
  return uri('<path d="M12 2 L14.2 9.8 L22 12 L14.2 14.2 L12 22 L9.8 14.2 L2 12 L9.8 9.8 Z"/>', color, false);
}

export function sunGlyph(color: string): string {
  return uri(`<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.5" fill="${color}" stroke="none"/>`, color);
}

export function moonGlyph(color: string): string {
  return uri('<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>', color);
}
