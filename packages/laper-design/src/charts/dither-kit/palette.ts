/**
 * [INPUT]: CSS custom properties --laper-dither-*-{fill,line,star} (SSR-safe)
 * [OUTPUT]: DitherColor · DitherSeed · PALETTE · isDitherColor · seedOfColor · clearPaletteCache · rgb
 * [POS]: packages/laper-design/src/charts/dither-kit/palette.ts — single color boundary for canvas renderers
 * [PROTOCOL]: Update this header on change.
 */

export const COLOR_NAMES = [
  'green',
  'blue',
  'purple',
  'pink',
  'orange',
  'red',
  'grey',
] as const;

export type DitherColor = (typeof COLOR_NAMES)[number];

export type RgbChannels = readonly [number, number, number];

export interface DitherSeed {
  readonly fill: RgbChannels;
  readonly line: RgbChannels;
  readonly star: RgbChannels;
}

const COLOR_SET: ReadonlySet<string> = new Set(COLOR_NAMES);

const FALLBACK_SEED: DitherSeed = Object.freeze({
  fill: Object.freeze([92, 92, 100] as const),
  line: Object.freeze([140, 140, 150] as const),
  star: Object.freeze([165, 165, 175] as const),
});

const seedCache = new Map<DitherColor, DitherSeed>();

const parseChannels = (value: string, fallback: RgbChannels): RgbChannels => {
  const parts = value.trim().split(/\s+/).map(Number);
  if (parts.length === 3 && parts.every(Number.isFinite)) {
    return Object.freeze([parts[0]!, parts[1]!, parts[2]!] as const);
  }
  return fallback;
};

export const isDitherColor = (value: unknown): value is DitherColor =>
  typeof value === 'string' && COLOR_SET.has(value);

export const clearPaletteCache = (): void => {
  seedCache.clear();
};

export function seedOfColor(input?: string): DitherSeed {
  const color: DitherColor = isDitherColor(input) ? input : 'grey';
  const cached = seedCache.get(color);
  if (cached) return cached;
  if (typeof document === 'undefined') return FALLBACK_SEED;

  const styles = getComputedStyle(document.documentElement);
  const seed: DitherSeed = Object.freeze({
    fill: parseChannels(styles.getPropertyValue(`--laper-dither-${color}-fill`), FALLBACK_SEED.fill),
    line: parseChannels(styles.getPropertyValue(`--laper-dither-${color}-line`), FALLBACK_SEED.line),
    star: parseChannels(styles.getPropertyValue(`--laper-dither-${color}-star`), FALLBACK_SEED.star),
  });
  seedCache.set(color, seed);
  return seed;
}

const paletteObj = {} as Record<DitherColor, DitherSeed>;
COLOR_NAMES.forEach((color) => {
  Object.defineProperty(paletteObj, color, {
    enumerable: true,
    get: () => seedOfColor(color),
  });
});

export const PALETTE: Readonly<Record<DitherColor, DitherSeed>> = Object.freeze(paletteObj);

export const rgb = ([r, g, b]: RgbChannels, k = 1, a = 1): string =>
  `rgba(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)},${a})`;
