/**
 * [INPUT]: None (zero-dependency pure color science data module)
 * [OUTPUT]: 37-color Laper Racing Green harmonic spectrum (`laperColors`), hue-sorted honeycomb table
 *           (`laperColorsSortedByHue`), `LAPER_ORANGE`, and 11 color selection/distance utilities.
 * [POS]: packages/laper-design/src/tokens/colors.ts — perceptual color token source of truth.
 * [PROTOCOL]: Update this header on change. Keep `laperColors` and `laperColorsSortedByHue` synchronized.
 */

export interface HslColor {
  readonly h: number;
  readonly s: number;
  readonly l: number;
}

export interface LaperColor {
  readonly hex: string;
  readonly id: string;
  readonly name: string;
  /** Alias of `id` preserved for i18n lookup tables */
  readonly i18nKey: string;
  readonly hsl: HslColor;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Color Science: Harmonic spectrum anchored on Primary Racing Green (H = 153°)
//   Monochromatic (H≈153°), Analogous (H≈120-130° & 170-185°),
//   Triadic (H≈260-285° & 25-50°), Complementary (H≈330-350°),
//   Split-complementary (H≈0-15°), Contrasting blues (H≈200-230°),
//   and Racing-Green-tinted neutral slates.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export const laperColors: readonly LaperColor[] = [
  // Core Greens — Racing Green monochromatic family (H≈150-160°)
  { hex: '#1a4a35', id: 'racing_green', i18nKey: 'racing_green', name: 'Racing Green', hsl: { h: 153, s: 47, l: 20 } },
  { hex: '#0d3d2a', id: 'british_green', i18nKey: 'british_green', name: 'British Green', hsl: { h: 153, s: 65, l: 14 } },
  { hex: '#2d6b4f', id: 'emerald_forest', i18nKey: 'emerald_forest', name: 'Emerald Forest', hsl: { h: 153, s: 42, l: 30 } },
  { hex: '#3d8b68', id: 'jade_green', i18nKey: 'jade_green', name: 'Jade Green', hsl: { h: 153, s: 38, l: 39 } },

  // Teals — Analogous (H≈170-185°)
  { hex: '#00A78E', id: 'tiffany_cyan', i18nKey: 'tiffany_cyan', name: 'Tiffany Cyan', hsl: { h: 171, s: 100, l: 33 } },
  { hex: '#00897B', id: 'persian_green', i18nKey: 'persian_green', name: 'Persian Green', hsl: { h: 174, s: 100, l: 27 } },
  { hex: '#006B5A', id: 'deep_teal', i18nKey: 'deep_teal', name: 'Deep Teal', hsl: { h: 168, s: 100, l: 21 } },
  { hex: '#004D40', id: 'midnight_teal', i18nKey: 'midnight_teal', name: 'Midnight Teal', hsl: { h: 172, s: 100, l: 15 } },

  // Yellow-Greens — Analogous (H≈72-125°)
  { hex: '#2E7D32', id: 'grass_green', i18nKey: 'grass_green', name: 'Grass Green', hsl: { h: 122, s: 46, l: 34 } },
  { hex: '#388E3C', id: 'spring_green', i18nKey: 'spring_green', name: 'Spring Green', hsl: { h: 122, s: 42, l: 39 } },
  { hex: '#4B5320', id: 'military_olive', i18nKey: 'military_olive', name: 'Military Olive', hsl: { h: 72, s: 45, l: 22 } },
  { hex: '#6B8E23', id: 'olive_drab', i18nKey: 'olive_drab', name: 'Olive Drab', hsl: { h: 80, s: 60, l: 35 } },

  // Golds & Oranges — Triadic (H≈21-51°)
  { hex: '#FFD700', id: 'oscar_gold', i18nKey: 'oscar_gold', name: 'Oscar Gold', hsl: { h: 51, s: 100, l: 50 } },
  { hex: '#F4A300', id: 'amber_gold', i18nKey: 'amber_gold', name: 'Amber Gold', hsl: { h: 42, s: 100, l: 48 } },
  { hex: '#E65100', id: 'burnt_orange', i18nKey: 'burnt_orange', name: 'Burnt Orange', hsl: { h: 21, s: 100, l: 45 } },
  { hex: '#BF6A00', id: 'copper_rust', i18nKey: 'copper_rust', name: 'Copper Rust', hsl: { h: 33, s: 100, l: 37 } },

  // Purples — Triadic (H≈262-291°)
  { hex: '#5E35B1', id: 'royal_purple', i18nKey: 'royal_purple', name: 'Royal Purple', hsl: { h: 262, s: 52, l: 45 } },
  { hex: '#4527A0', id: 'deep_violet', i18nKey: 'deep_violet', name: 'Deep Violet', hsl: { h: 262, s: 58, l: 39 } },
  { hex: '#7B1FA2', id: 'magic_purple', i18nKey: 'magic_purple', name: 'Magic Purple', hsl: { h: 291, s: 68, l: 38 } },
  { hex: '#6A1B9A', id: 'orchid_purple', i18nKey: 'orchid_purple', name: 'Orchid Purple', hsl: { h: 286, s: 70, l: 35 } },

  // Rose Reds — Complementary (H≈328-337°)
  { hex: '#C2185B', id: 'rose_red', i18nKey: 'rose_red', name: 'Rose Red', hsl: { h: 336, s: 76, l: 43 } },
  { hex: '#AD1457', id: 'cerise', i18nKey: 'cerise', name: 'Cerise', hsl: { h: 332, s: 79, l: 38 } },
  { hex: '#880E4F', id: 'burgundy_rose', i18nKey: 'burgundy_rose', name: 'Burgundy Rose', hsl: { h: 328, s: 81, l: 29 } },
  { hex: '#D81B60', id: 'fuchsia_pink', i18nKey: 'fuchsia_pink', name: 'Fuchsia Pink', hsl: { h: 337, s: 78, l: 48 } },

  // Pure Reds — Split-complementary (H≈0-1°)
  { hex: '#C62828', id: 'ferrari_red', i18nKey: 'ferrari_red', name: 'Ferrari Red', hsl: { h: 0, s: 67, l: 47 } },
  { hex: '#B71C1C', id: 'crimson_blood', i18nKey: 'crimson_blood', name: 'Crimson Blood', hsl: { h: 0, s: 74, l: 41 } },
  { hex: '#D32F2F', id: 'signal_red', i18nKey: 'signal_red', name: 'Signal Red', hsl: { h: 0, s: 65, l: 51 } },
  { hex: '#E53935', id: 'scarlet', i18nKey: 'scarlet', name: 'Scarlet', hsl: { h: 1, s: 76, l: 55 } },

  // Blues — Contrasting (H≈199-231°)
  { hex: '#1565C0', id: 'cobalt_blue', i18nKey: 'cobalt_blue', name: 'Cobalt Blue', hsl: { h: 213, s: 80, l: 42 } },
  { hex: '#0D47A1', id: 'sapphire_blue', i18nKey: 'sapphire_blue', name: 'Sapphire Blue', hsl: { h: 218, s: 84, l: 34 } },
  { hex: '#1976D2', id: 'ocean_blue', i18nKey: 'ocean_blue', name: 'Ocean Blue', hsl: { h: 210, s: 74, l: 46 } },
  { hex: '#0277BD', id: 'cerulean', i18nKey: 'cerulean', name: 'Cerulean', hsl: { h: 199, s: 98, l: 37 } },
  { hex: '#3F51B5', id: 'indigo_blue', i18nKey: 'indigo_blue', name: 'Indigo Blue', hsl: { h: 231, s: 48, l: 48 } },

  // Green-tinted Neutral Slates (H≈150-158°)
  { hex: '#2C3E35', id: 'slate_forest', i18nKey: 'slate_forest', name: 'Slate Forest', hsl: { h: 150, s: 17, l: 21 } },
  { hex: '#3E524A', id: 'charcoal_green', i18nKey: 'charcoal_green', name: 'Charcoal Green', hsl: { h: 156, s: 14, l: 28 } },
  { hex: '#566E62', id: 'sage_gray', i18nKey: 'sage_gray', name: 'Sage Gray', hsl: { h: 150, s: 12, l: 38 } },
  { hex: '#78948A', id: 'lichen_gray', i18nKey: 'lichen_gray', name: 'Lichen Gray', hsl: { h: 158, s: 11, l: 53 } },
] as const;

const burntOrange = laperColors.find((c) => c.id === 'burnt_orange');
if (!burntOrange) {
  throw new Error('laperColors is missing required burnt_orange entry');
}

/** Fixed accent orange derived from the spectrum's burnt_orange entry */
export const LAPER_ORANGE: string = burntOrange.hex;

/** Precomputed spectral hue order for the 37-cell HoneycombColorPicker */
export const laperColorsSortedByHue: readonly LaperColor[] = [
  // H=0-51: Red -> Orange -> Gold
  laperColors[25]!, // crimson_blood
  laperColors[24]!, // ferrari_red
  laperColors[26]!, // signal_red
  laperColors[27]!, // scarlet
  laperColors[14]!, // burnt_orange
  laperColors[15]!, // copper_rust
  laperColors[13]!, // amber_gold
  laperColors[12]!, // oscar_gold

  // H=72-122: Olive -> Grass
  laperColors[10]!, // military_olive
  laperColors[11]!, // olive_drab
  laperColors[8]!,  // grass_green
  laperColors[9]!,  // spring_green

  // H=150-174: Racing Green -> Teal
  laperColors[33]!, // slate_forest
  laperColors[1]!,  // british_green
  laperColors[0]!,  // racing_green
  laperColors[2]!,  // emerald_forest
  laperColors[3]!,  // jade_green
  laperColors[34]!, // charcoal_green
  laperColors[36]!, // lichen_gray
  laperColors[6]!,  // deep_teal
  laperColors[4]!,  // tiffany_cyan
  laperColors[7]!,  // midnight_teal
  laperColors[5]!,  // persian_green

  // H=199-231: Cerulean -> Indigo
  laperColors[31]!, // cerulean
  laperColors[30]!, // ocean_blue
  laperColors[28]!, // cobalt_blue
  laperColors[29]!, // sapphire_blue
  laperColors[32]!, // indigo_blue

  // H=262-291: Violet -> Purple
  laperColors[17]!, // deep_violet
  laperColors[16]!, // royal_purple
  laperColors[19]!, // orchid_purple
  laperColors[18]!, // magic_purple

  // H=328-337: Rose
  laperColors[22]!, // burgundy_rose
  laperColors[21]!, // cerise
  laperColors[20]!, // rose_red
  laperColors[23]!, // fuchsia_pink

  // Neutral balance cell
  laperColors[35]!, // sage_gray
] as const;

export const getAllColorHexes = (): string[] => laperColors.map((c) => c.hex);

export const getColorByHex = (hex: string): LaperColor | null => {
  if (!hex) return null;
  const target = hex.toLowerCase();
  return laperColors.find((c) => c.hex.toLowerCase() === target) ?? null;
};

/** Find the closest spectrum entry by RGB Euclidean distance */
export const getNearestColor = (hex: string): LaperColor | null => {
  if (!hex || typeof hex !== 'string') return null;
  const exact = getColorByHex(hex);
  if (exact) return exact;

  const h = hex.replace('#', '');
  if (h.length !== 6) return null;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return null;

  let nearest: LaperColor | null = null;
  let minDist = Infinity;
  for (const c of laperColors) {
    const ch = c.hex.replace('#', '');
    const cr = parseInt(ch.slice(0, 2), 16);
    const cg = parseInt(ch.slice(2, 4), 16);
    const cb = parseInt(ch.slice(4, 6), 16);
    const d = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2;
    if (d < minDist) {
      minDist = d;
      nearest = c;
    }
  }
  return nearest;
};

export const getColorByIndex = (index: number): LaperColor => {
  const safeIndex = ((index % laperColors.length) + laperColors.length) % laperColors.length;
  return laperColors[safeIndex]!;
};

export const getColorCount = (): number => laperColors.length;

export const getNextDifferentColor = (currentHex?: string | null): LaperColor => {
  if (!currentHex) return laperColors[0]!;
  const target = currentHex.toLowerCase();
  const currentIndex = laperColors.findIndex((c) => c.hex.toLowerCase() === target);
  if (currentIndex === -1) return laperColors[0]!;
  return laperColors[(currentIndex + 1) % laperColors.length]!;
};

/** Deterministic string seed -> spectrum index via 32-bit FNV-1a hash */
export const hashStringToColorIndex = (seed: string): number => {
  if (!seed || typeof seed !== 'string') return 0;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash % laperColors.length;
};

/** Deterministic string seed -> spectrum hex color */
export const getColorByStringSeed = (seed: string): string => {
  return laperColors[hashStringToColorIndex(seed)]!.hex;
};

export const getRandomColor = (excludeHex: string | null = null): LaperColor => {
  const exclude = excludeHex?.toLowerCase();
  const available = exclude
    ? laperColors.filter((c) => c.hex.toLowerCase() !== exclude)
    : laperColors;
  const pool = available.length > 0 ? available : laperColors;
  return pool[Math.floor(Math.random() * pool.length)]!;
};

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1]!, 16),
        g: parseInt(result[2]!, 16),
        b: parseInt(result[3]!, 16),
      }
    : { r: 0, g: 0, b: 0 };
}

function colorDistance(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  const dr = rgb1.r - rgb2.r;
  const dg = rgb1.g - rgb2.g;
  const db = rgb1.b - rgb2.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Smart color picker: prefers unused colors, maximizing RGB Euclidean distance
 * from `lastColorHex` so consecutive items remain visually distinct.
 */
export const getSmartColor = (
  usedColorHexes: readonly string[] = [],
  lastColorHex: string | null = null,
): LaperColor => {
  const usedSet = new Set(usedColorHexes.map((h) => h.toLowerCase()));
  const lastHex = lastColorHex?.toLowerCase();
  const unused = laperColors.filter((c) => !usedSet.has(c.hex.toLowerCase()));

  if (!lastHex) {
    return unused[0] ?? laperColors[0]!;
  }

  const candidates = unused.length > 0 ? unused : laperColors;
  let maxDistance = -1;
  let bestColor = candidates[0]!;

  for (const color of candidates) {
    const distance = colorDistance(color.hex, lastHex);
    if (distance > maxDistance) {
      maxDistance = distance;
      bestColor = color;
    }
  }

  return bestColor;
};

/** Reorders the spectrum with unused colors first and already-used colors at the end */
export const reorderColorsByUsage = (usedColorHexes: readonly string[] = []): LaperColor[] => {
  const usedSet = new Set(usedColorHexes.map((h) => h.toLowerCase()));
  const unused = laperColors.filter((c) => !usedSet.has(c.hex.toLowerCase()));
  const used = laperColors.filter((c) => usedSet.has(c.hex.toLowerCase()));
  return [...unused, ...used];
};
