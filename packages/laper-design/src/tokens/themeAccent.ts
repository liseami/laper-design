/**
 * [INPUT]: None (zero-dependency pure color science & SSR-safe DOM stylesheet injector)
 * [OUTPUT]: ThemeAccentPalette, ThemeAccentTone, DEFAULT_THEME_ACCENT_HEX, THEME_ACCENT_CHANGE_EVENT,
 *           THEME_ACCENT_STYLE_ATTR, isValidHexColor, normalizeHexColor, deriveThemeAccent,
 *           generateThemeAccentCss, applyThemeAccent, resetThemeAccent
 * [POS]: packages/laper-design/src/tokens/themeAccent.ts — first-class dynamic theme accent engine for Light & Dark modes
 * [PROTOCOL]: Update this header on change.
 */

export interface ThemeAccentTone {
  primary: string;
  primaryHover: string;
  primaryForeground: string;
  ring: string;
  accentSoft: string;
  accentBorder: string;
  glow: string;
  rgbTriplet: string;
}

export interface ThemeAccentPalette {
  sourceHex: string;
  light: ThemeAccentTone;
  dark: ThemeAccentTone;
}

interface Rgb {
  r: number;
  g: number;
  b: number;
}

interface Hsl {
  h: number;
  s: number;
  l: number;
}

export const DEFAULT_THEME_ACCENT_HEX = '#1a4a35';
export const THEME_ACCENT_CHANGE_EVENT = 'laper-theme-accent-change';
export const THEME_ACCENT_STYLE_ATTR = 'data-laper-theme-accent';

const LIGHT_INK = '#ffffff';
const DARK_INK = '#111315';

const LIGHT_INK_RGB: Rgb = { r: 255, g: 255, b: 255 };
const DARK_INK_RGB: Rgb = { r: 17, g: 19, b: 21 };

// Reference surfaces used to guarantee crisp WCAG AA contrast in both themes
const LIGHT_SURFACE_RGB: Rgb = { r: 250, g: 250, b: 248 }; // #fafaf8 paper
const DARK_CARD_RGB: Rgb = { r: 39, g: 38, b: 37 }; // #272625 obsidian card

const LIGHT_MIN_CONTRAST = 4.5;
const DARK_MIN_CONTRAST = 5.4;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

// ═══════════════════════════════════════════════════════════════════════════
// Hex Validation, Normalization & Color-Space Math
// ═══════════════════════════════════════════════════════════════════════════

/** Normalizes a 3- or 6-digit hex string (with or without leading `#`) to lowercase `#rrggbb`. */
export function normalizeHexColor(hex: string): string | null {
  if (typeof hex !== 'string') return null;
  const trimmed = hex.trim();
  const raw = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed;

  if (/^[0-9a-f]{3}$/i.test(raw)) {
    const expanded = raw
      .toLowerCase()
      .split('')
      .map((ch) => ch + ch)
      .join('');
    return `#${expanded}`;
  }

  if (/^[0-9a-f]{6}$/i.test(raw)) {
    return `#${raw.toLowerCase()}`;
  }

  return null;
}

/** Returns true when `hex` is a valid 3- or 6-digit hexadecimal color string. */
export function isValidHexColor(hex: string): boolean {
  return normalizeHexColor(hex) !== null;
}

function hexToRgb(normalizedHex: string): Rgb {
  const value = parseInt(normalizedHex.slice(1), 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function rgbToHex({ r, g, b }: Rgb): string {
  const toByte = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

function rgbToTriplet({ r, g, b }: Rgb): string {
  return `${clamp(Math.round(r), 0, 255)} ${clamp(Math.round(g), 0, 255)} ${clamp(Math.round(b), 0, 255)}`;
}

function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;

  if (delta === 0) {
    return { h: 0, s: 0, l: l * 100 };
  }

  const s = delta / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (max === rn) {
    h = ((gn - bn) / delta) % 6;
  } else if (max === gn) {
    h = (bn - rn) / delta + 2;
  } else {
    h = (rn - gn) / delta + 4;
  }

  h *= 60;
  if (h < 0) h += 360;

  return { h, s: s * 100, l: l * 100 };
}

function hslToRgb({ h, s, l }: Hsl): Rgb {
  const hue = ((h % 360) + 360) % 360;
  const sat = clamp(s, 0, 100) / 100;
  const lig = clamp(l, 0, 100) / 100;

  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;

  let r1 = 0;
  let g1 = 0;
  let b1 = 0;

  if (hue < 60) {
    r1 = c;
    g1 = x;
  } else if (hue < 120) {
    r1 = x;
    g1 = c;
  } else if (hue < 180) {
    g1 = c;
    b1 = x;
  } else if (hue < 240) {
    g1 = x;
    b1 = c;
  } else if (hue < 300) {
    r1 = x;
    b1 = c;
  } else {
    r1 = c;
    b1 = x;
  }

  return {
    r: clamp(Math.round((r1 + m) * 255), 0, 255),
    g: clamp(Math.round((g1 + m) * 255), 0, 255),
    b: clamp(Math.round((b1 + m) * 255), 0, 255),
  };
}

function mixRgb(from: Rgb, to: Rgb, weight: number): Rgb {
  const t = clamp(weight, 0, 1);
  return {
    r: Math.round(from.r + (to.r - from.r) * t),
    g: Math.round(from.g + (to.g - from.g) * t),
    b: Math.round(from.b + (to.b - from.b) * t),
  };
}

function linearizeChannel(channel255: number): number {
  const s = clamp(channel255, 0, 255) / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(rgb: Rgb): number {
  return (
    0.2126 * linearizeChannel(rgb.r) +
    0.7152 * linearizeChannel(rgb.g) +
    0.0722 * linearizeChannel(rgb.b)
  );
}

function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

function pickOptimalForeground(bgRgb: Rgb): string {
  return contrastRatio(bgRgb, LIGHT_INK_RGB) >= contrastRatio(bgRgb, DARK_INK_RGB)
    ? LIGHT_INK
    : DARK_INK;
}

// ═══════════════════════════════════════════════════════════════════════════
// Theme Accent Derivation (Light Grounding & Dark Lifting)
// ═══════════════════════════════════════════════════════════════════════════

function deriveLightPrimary(sourceHsl: Hsl, sourceRgb: Rgb): Rgb {
  if (contrastRatio(sourceRgb, LIGHT_SURFACE_RGB) >= LIGHT_MIN_CONTRAST) {
    return sourceRgb;
  }

  // Ground overly bright/neon picks while preserving hue identity
  const groundedS = sourceHsl.s >= 10 ? Math.min(sourceHsl.s, 92) : sourceHsl.s;
  let lo = 10;
  let hi = Math.min(sourceHsl.l, 85);
  let best = hslToRgb({ h: sourceHsl.h, s: groundedS, l: lo });

  for (let i = 0; i < 18; i += 1) {
    const mid = (lo + hi) / 2;
    const candidate = hslToRgb({ h: sourceHsl.h, s: groundedS, l: mid });
    if (contrastRatio(candidate, LIGHT_SURFACE_RGB) >= LIGHT_MIN_CONTRAST) {
      best = candidate;
      lo = mid;
    } else {
      hi = mid;
    }
  }

  return best;
}

function deriveDarkPrimary(sourceHsl: Hsl): Rgb {
  // Lift saturation slightly on chromatic hues so dark surfaces pop cleanly without muddiness
  const liftedS =
    sourceHsl.s < 18
      ? Math.min(sourceHsl.s * 1.15, 24)
      : clamp(sourceHsl.s * 1.15, sourceHsl.s, 88);

  // Cap blinding near-white inputs so hover remains distinguishable
  const maxL = sourceHsl.s < 10 ? 82 : 76;
  const initialL = clamp(sourceHsl.l, 12, maxL);
  const initialRgb = hslToRgb({ h: sourceHsl.h, s: liftedS, l: initialL });

  if (contrastRatio(initialRgb, DARK_CARD_RGB) >= DARK_MIN_CONTRAST) {
    return initialRgb;
  }

  // Binary search upward for the lowest lightness clearing DARK_MIN_CONTRAST on dark cards
  let lo = initialL;
  let hi = 84;
  let best = hslToRgb({ h: sourceHsl.h, s: liftedS, l: hi });

  for (let i = 0; i < 18; i += 1) {
    const mid = (lo + hi) / 2;
    const candidate = hslToRgb({ h: sourceHsl.h, s: liftedS, l: mid });
    if (contrastRatio(candidate, DARK_CARD_RGB) >= DARK_MIN_CONTRAST) {
      best = candidate;
      hi = mid;
    } else {
      lo = mid;
    }
  }

  return best;
}

function buildLightTone(rgb: Rgb): ThemeAccentTone {
  const hsl = rgbToHsl(rgb);
  const hoverL = hsl.l >= 14 ? clamp(hsl.l - 6, 8, 92) : clamp(hsl.l + 10, 14, 30);
  const primary = rgbToHex(rgb);
  const primaryHover = rgbToHex(hslToRgb({ h: hsl.h, s: hsl.s, l: hoverL }));
  const primaryForeground = pickOptimalForeground(rgb);
  const { r, g, b } = rgb;

  return {
    primary,
    primaryHover,
    primaryForeground,
    ring: primary,
    accentSoft: `rgba(${r}, ${g}, ${b}, 0.1)`,
    accentBorder: `rgba(${r}, ${g}, ${b}, 0.28)`,
    glow: `0 0 0 3px rgba(${r}, ${g}, ${b}, 0.2), 0 0 12px rgba(${r}, ${g}, ${b}, 0.15)`,
    rgbTriplet: rgbToTriplet(rgb),
  };
}

function buildDarkTone(rgb: Rgb): ThemeAccentTone {
  const hsl = rgbToHsl(rgb);
  const hoverL = hsl.l <= 80 ? clamp(hsl.l + 6, 24, 92) : clamp(hsl.l - 8, 52, 86);
  const primary = rgbToHex(rgb);
  const primaryHover = rgbToHex(hslToRgb({ h: hsl.h, s: hsl.s, l: hoverL }));
  const primaryForeground = pickOptimalForeground(rgb);
  const { r, g, b } = rgb;

  return {
    primary,
    primaryHover,
    primaryForeground,
    ring: primary,
    accentSoft: `rgba(${r}, ${g}, ${b}, 0.16)`,
    accentBorder: `rgba(${r}, ${g}, ${b}, 0.36)`,
    glow: `0 0 0 3px rgba(${r}, ${g}, ${b}, 0.24), 0 0 14px rgba(${r}, ${g}, ${b}, 0.18)`,
    rgbTriplet: rgbToTriplet(rgb),
  };
}

/**
 * Derives WCAG-aware Light and Dark theme accent palettes from any 3- or 6-digit hex color.
 * Falls back cleanly to `DEFAULT_THEME_ACCENT_HEX` (`#1a4a35`) when given an invalid string.
 */
export function deriveThemeAccent(hex: string): ThemeAccentPalette {
  const sourceHex = normalizeHexColor(hex) ?? DEFAULT_THEME_ACCENT_HEX;
  const sourceRgb = hexToRgb(sourceHex);
  const sourceHsl = rgbToHsl(sourceRgb);

  const lightRgb = deriveLightPrimary(sourceHsl, sourceRgb);
  const darkRgb = deriveDarkPrimary(sourceHsl);

  return {
    sourceHex,
    light: buildLightTone(lightRgb),
    dark: buildDarkTone(darkRgb),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// CSS Token Sheet Generation & Live DOM Application
// ═══════════════════════════════════════════════════════════════════════════

function deriveDitherTriplets(baseRgb: Rgb, liftForLight: boolean): {
  fillHex: string;
  fill: string;
  line: string;
  star: string;
} {
  let fillRgb = baseRgb;
  if (liftForLight) {
    const hsl = rgbToHsl(baseRgb);
    const fillL = clamp(hsl.l + 11, 28, 48);
    fillRgb = hslToRgb({ h: hsl.h, s: hsl.s, l: fillL });
  }
  const lineRgb = mixRgb(fillRgb, LIGHT_INK_RGB, 0.42);
  const starRgb = mixRgb(fillRgb, LIGHT_INK_RGB, 0.72);

  return {
    fillHex: rgbToHex(fillRgb),
    fill: rgbToTriplet(fillRgb),
    line: rgbToTriplet(lineRgb),
    star: rgbToTriplet(starRgb),
  };
}

function buildThemeAccentCssFromPalette(palette: ThemeAccentPalette): string {
  const lightRgb = hexToRgb(palette.light.primary);
  const darkRgb = hexToRgb(palette.dark.primary);
  const lightDither = deriveDitherTriplets(lightRgb, true);
  const darkDither = deriveDitherTriplets(darkRgb, false);

  const lightGlowSoft = `0 0 0 3px rgba(${lightRgb.r}, ${lightRgb.g}, ${lightRgb.b}, 0.1), 0 0 12px rgba(${lightRgb.r}, ${lightRgb.g}, ${lightRgb.b}, 0.08)`;
  const darkGlowSoft = `0 0 0 3px rgba(${darkRgb.r}, ${darkRgb.g}, ${darkRgb.b}, 0.12), 0 0 14px rgba(${darkRgb.r}, ${darkRgb.g}, ${darkRgb.b}, 0.09)`;

  return [
    ':root {',
    `  --primary: ${palette.light.primary};`,
    `  --primary-hover: ${palette.light.primaryHover};`,
    `  --primary-foreground: ${palette.light.primaryForeground};`,
    `  --ring: ${palette.light.ring};`,
    `  --accent-soft: ${palette.light.accentSoft};`,
    `  --accent-border: ${palette.light.accentBorder};`,
    `  --primary-rgb: ${palette.light.rgbTriplet};`,
    `  --glow-primary: ${palette.light.glow};`,
    `  --glow-primary-soft: ${lightGlowSoft};`,
    `  --chart-1: ${palette.light.primary};`,
    `  --sidebar-primary: ${palette.light.primary};`,
    `  --sidebar-primary-foreground: ${palette.light.primaryForeground};`,
    `  --sidebar-ring: ${palette.light.ring};`,
    `  --ticket-pasture: ${palette.light.primary};`,
    `  --ticket-pasture-ink: ${palette.light.primaryForeground};`,
    `  --success: ${palette.light.primary};`,
    `  --tech-green: ${lightDither.fillHex};`,
    `  --tech-green-dark: ${palette.light.primary};`,
    `  --laper-dither-green-fill: ${lightDither.fill};`,
    `  --laper-dither-green-line: ${lightDither.line};`,
    `  --laper-dither-green-star: ${lightDither.star};`,
    '}',
    '',
    '.dark {',
    `  --primary: ${palette.dark.primary};`,
    `  --primary-hover: ${palette.dark.primaryHover};`,
    `  --primary-foreground: ${palette.dark.primaryForeground};`,
    `  --ring: ${palette.dark.ring};`,
    `  --accent-soft: ${palette.dark.accentSoft};`,
    `  --accent-border: ${palette.dark.accentBorder};`,
    `  --primary-rgb: ${palette.dark.rgbTriplet};`,
    `  --glow-primary: ${palette.dark.glow};`,
    `  --glow-primary-soft: ${darkGlowSoft};`,
    `  --chart-1: ${palette.dark.primary};`,
    `  --sidebar-primary: ${palette.dark.primary};`,
    `  --sidebar-primary-foreground: ${palette.dark.primaryForeground};`,
    `  --sidebar-ring: ${palette.dark.ring};`,
    `  --ticket-pasture: ${palette.light.primary};`,
    `  --ticket-pasture-ink: ${palette.light.primaryForeground};`,
    `  --success: ${palette.dark.primary};`,
    `  --tech-green: ${palette.dark.primary};`,
    `  --tech-green-dark: ${palette.light.primary};`,
    `  --laper-dither-green-fill: ${darkDither.fill};`,
    `  --laper-dither-green-line: ${darkDither.line};`,
    `  --laper-dither-green-star: ${darkDither.star};`,
    '}',
  ].join('\n');
}

/** Generates copy-pasteable `:root` + `.dark` CSS custom property overrides for any hex accent. */
export function generateThemeAccentCss(hex: string): string {
  return buildThemeAccentCssFromPalette(deriveThemeAccent(hex));
}

function resolveDocument(doc?: Document): Document | undefined {
  if (doc) return doc;
  return typeof document !== 'undefined' ? document : undefined;
}

function dispatchThemeAccentEvent(doc: Document | undefined, detail: ThemeAccentPalette | null): void {
  const win = doc?.defaultView ?? (typeof window !== 'undefined' ? window : undefined);
  if (!win || typeof win.dispatchEvent !== 'function') return;

  try {
    if (typeof CustomEvent === 'function') {
      win.dispatchEvent(new CustomEvent(THEME_ACCENT_CHANGE_EVENT, { detail }));
    } else if (typeof Event === 'function') {
      win.dispatchEvent(new Event(THEME_ACCENT_CHANGE_EVENT));
    }
  } catch {
    // Isolate synthetic/restricted window environments
  }
}

/**
 * Injects or updates `<style data-laper-theme-accent>` with both `:root` and `.dark` token overrides
 * so toggling `html.dark` switches instantly with zero JS listener lag. SSR-safe.
 */
export function applyThemeAccent(hex: string, doc?: Document): ThemeAccentPalette {
  const palette = deriveThemeAccent(hex);
  const targetDoc = resolveDocument(doc);
  if (!targetDoc) return palette;

  const css = buildThemeAccentCssFromPalette(palette);
  const host = targetDoc.head ?? targetDoc.documentElement;
  if (host) {
    let styleEl = targetDoc.querySelector<HTMLStyleElement>(`style[${THEME_ACCENT_STYLE_ATTR}]`);
    if (!styleEl) {
      styleEl = targetDoc.createElement('style');
      styleEl.setAttribute(THEME_ACCENT_STYLE_ATTR, palette.sourceHex);
      host.appendChild(styleEl);
    } else {
      styleEl.setAttribute(THEME_ACCENT_STYLE_ATTR, palette.sourceHex);
      if (host.lastElementChild !== styleEl) {
        host.appendChild(styleEl);
      }
    }
    styleEl.textContent = css;
  }

  dispatchThemeAccentEvent(targetDoc, palette);
  return palette;
}

/**
 * Removes `<style data-laper-theme-accent>` to restore the default Racing Green theme tokens
 * and notifies live subscribers (e.g. Dither-Kit canvas charts). SSR-safe.
 */
export function resetThemeAccent(doc?: Document): void {
  const targetDoc = resolveDocument(doc);
  if (!targetDoc) return;

  const existing = targetDoc.querySelector<HTMLStyleElement>(`style[${THEME_ACCENT_STYLE_ATTR}]`);
  existing?.remove();

  dispatchThemeAccentEvent(targetDoc, null);
}
