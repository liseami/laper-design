/**
 * [INPUT]: Pure helpers (zero external deps)
 * [OUTPUT]: hexToRgb01 (hex -> normalized [r, g, b]) · toPx (numeric/px offset parser)
 * [POS]: apps/playground/src/vendor/react-bits/PrismaticBurst/utils.ts — playground-only demo, excluded from the laper-design npm package
 * [SOURCE]: adapted from React Bits "Prismatic Burst" by David Haz — https://reactbits.dev/backgrounds/prismatic-burst
 *           License: MIT + Commons Clause (see ./NOTICE.md). Never re-export from laper-design.
 * [PROTOCOL]: Update this header on change.
 */

export const hexToRgb01 = (hex: string): [number, number, number] => {
  let h = hex.trim();
  if (h.startsWith('#')) h = h.slice(1);
  if (h.length === 3) {
    const r = h[0]!;
    const g = h[1]!;
    const b = h[2]!;
    h = r + r + g + g + b + b;
  }
  const intVal = parseInt(h, 16);
  if (Number.isNaN(intVal) || (h.length !== 6 && h.length !== 8)) return [1, 1, 1];
  const r = ((intVal >> 16) & 255) / 255;
  const g = ((intVal >> 8) & 255) / 255;
  const b = (intVal & 255) / 255;
  return [r, g, b];
};

export const toPx = (v: number | string | null | undefined): number => {
  if (v == null) return 0;
  if (typeof v === 'number') return v;
  const s = String(v).trim();
  const num = parseFloat(s.replace('px', ''));
  return Number.isNaN(num) ? 0 : num;
};
