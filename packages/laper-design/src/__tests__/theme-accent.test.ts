import { describe, expect, it } from 'bun:test';
import {
  DEFAULT_THEME_ACCENT_HEX,
  THEME_ACCENT_CHANGE_EVENT,
  THEME_ACCENT_STYLE_ATTR,
  applyThemeAccent,
  deriveThemeAccent,
  generateThemeAccentCss,
  isValidHexColor,
  normalizeHexColor,
  resetThemeAccent,
} from '../tokens';
import {
  getPaletteVersion,
  subscribePaletteChange,
} from '../charts/dither-kit/palette';

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const value = parseInt(hex.slice(1), 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(hexA: string, hexB: string): number {
  const la = relativeLuminance(hexA);
  const lb = relativeLuminance(hexB);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

interface MockStyleElement {
  tagName: 'STYLE';
  attributes: Record<string, string>;
  textContent: string | null;
  removed: boolean;
  setAttribute(name: string, value: string): void;
  getAttribute(name: string): string | null;
  remove(): void;
}

function createMockDom() {
  const listeners = new Map<string, Set<(event: Event) => void>>();
  const dispatched: Array<{ type: string; detail: unknown }> = [];
  const headChildren: MockStyleElement[] = [];

  const mockWindow = {
    addEventListener(type: string, fn: (event: Event) => void) {
      let set = listeners.get(type);
      if (!set) {
        set = new Set();
        listeners.set(type, set);
      }
      set.add(fn);
    },
    removeEventListener(type: string, fn: (event: Event) => void) {
      listeners.get(type)?.delete(fn);
    },
    dispatchEvent(event: Event) {
      const detail = 'detail' in event ? (event as CustomEvent).detail : undefined;
      dispatched.push({ type: event.type, detail });
      for (const fn of [...(listeners.get(event.type) ?? [])]) {
        fn(event);
      }
      return true;
    },
  };

  const mockHead = {
    get lastElementChild() {
      return headChildren[headChildren.length - 1] ?? null;
    },
    appendChild(el: MockStyleElement) {
      const idx = headChildren.indexOf(el);
      if (idx !== -1) headChildren.splice(idx, 1);
      headChildren.push(el);
      el.removed = false;
      return el;
    },
  };

  const mockDoc = {
    head: mockHead,
    documentElement: mockHead,
    defaultView: mockWindow,
    createElement(tag: string): MockStyleElement {
      if (tag.toLowerCase() !== 'style') {
        throw new Error(`Unexpected element tag: ${tag}`);
      }
      const el: MockStyleElement = {
        tagName: 'STYLE',
        attributes: {},
        textContent: '',
        removed: false,
        setAttribute(name: string, value: string) {
          this.attributes[name] = value;
        },
        getAttribute(name: string) {
          return this.attributes[name] ?? null;
        },
        remove() {
          const idx = headChildren.indexOf(this);
          if (idx !== -1) headChildren.splice(idx, 1);
          this.removed = true;
        },
      };
      return el;
    },
    querySelector(selector: string) {
      if (selector === `style[${THEME_ACCENT_STYLE_ATTR}]`) {
        return headChildren.find((el) => THEME_ACCENT_STYLE_ATTR in el.attributes) ?? null;
      }
      return null;
    },
  };

  return {
    doc: mockDoc as unknown as Document,
    win: mockWindow as unknown as Window,
    headChildren,
    dispatched,
  };
}

describe('tokens/themeAccent', () => {
  it('validates and normalizes 3- and 6-digit hex colors', () => {
    expect(DEFAULT_THEME_ACCENT_HEX).toBe('#1a4a35');

    expect(isValidHexColor('#1a4a35')).toBe(true);
    expect(isValidHexColor('1A4A35')).toBe(true);
    expect(isValidHexColor('#0f8')).toBe(true);
    expect(isValidHexColor('  #ABC  ')).toBe(true);
    expect(isValidHexColor('')).toBe(false);
    expect(isValidHexColor('#12')).toBe(false);
    expect(isValidHexColor('#12345')).toBe(false);
    expect(isValidHexColor('#12345678')).toBe(false);
    expect(isValidHexColor('#zzzzzz')).toBe(false);
    expect(isValidHexColor('rgb(26, 74, 53)')).toBe(false);

    expect(normalizeHexColor('#1A4A35')).toBe('#1a4a35');
    expect(normalizeHexColor('1a4a35')).toBe('#1a4a35');
    expect(normalizeHexColor('#0f8')).toBe('#00ff88');
    expect(normalizeHexColor('  F0A ')).toBe('#ff00aa');
    expect(normalizeHexColor('invalid')).toBeNull();
  });

  it('derives WCAG-compliant Light and Dark palettes across diverse colors', () => {
    const samples = [
      DEFAULT_THEME_ACCENT_HEX, // Racing Green (dark default)
      '#0d47a1', // Deep Sapphire Blue
      '#5e35b1', // Royal Purple
      '#e53935', // Scarlet Red
      '#ffd700', // Bright Oscar Gold / Yellow
      '#00ffff', // Neon Cyan
      '#a8e6cf', // Pastel Mint
      '#000000', // Pure Black
      '#ffffff', // Pure White
      '#f0a', // 3-digit Magenta
    ];

    for (const input of samples) {
      const palette = deriveThemeAccent(input);
      expect(palette.sourceHex).toBe(normalizeHexColor(input)!);

      for (const mode of ['light', 'dark'] as const) {
        const tone = palette[mode];
        expect(tone.primary).toMatch(/^#[0-9a-f]{6}$/);
        expect(tone.primaryHover).toMatch(/^#[0-9a-f]{6}$/);
        expect(tone.ring).toBe(tone.primary);
        expect(['#ffffff', '#111315']).toContain(tone.primaryForeground);

        const { r, g, b } = hexToRgb(tone.primary);
        expect(tone.rgbTriplet).toBe(`${r} ${g} ${b}`);
        expect(tone.accentSoft).toContain(`rgba(${r}, ${g}, ${b},`);
        expect(tone.accentBorder).toContain(`rgba(${r}, ${g}, ${b},`);
        expect(tone.glow).toContain(`rgba(${r}, ${g}, ${b},`);

        // Button ink on accent background must always clear WCAG AA (4.5:1)
        expect(contrastRatio(tone.primary, tone.primaryForeground)).toBeGreaterThanOrEqual(4.5);
      }

      // Light accent on paper (#fafaf8) must clear WCAG AA (4.5:1)
      expect(contrastRatio(palette.light.primary, '#fafaf8')).toBeGreaterThanOrEqual(4.5);
      // Dark accent on dark card (#272625) must clear WCAG AA (4.5:1)
      expect(contrastRatio(palette.dark.primary, '#272625')).toBeGreaterThanOrEqual(4.5);
    }

    // Default Racing Green preserves exact light primary and lifts dark primary cleanly
    const racingGreen = deriveThemeAccent(DEFAULT_THEME_ACCENT_HEX);
    expect(racingGreen.light.primary).toBe('#1a4a35');
    expect(racingGreen.light.rgbTriplet).toBe('26 74 53');
    expect(racingGreen.light.primaryForeground).toBe('#ffffff');
    expect(racingGreen.dark.primaryForeground).toBe('#111315');

    // Invalid input gracefully falls back to DEFAULT_THEME_ACCENT_HEX
    const fallback = deriveThemeAccent('not-a-color');
    expect(fallback.sourceHex).toBe(DEFAULT_THEME_ACCENT_HEX);
    expect(fallback.light.primary).toBe('#1a4a35');
  });

  it('generates copy-pasteable :root and .dark CSS covering all accent tokens', () => {
    const css = generateThemeAccentCss('#1565c0');
    expect(css).toContain(':root {');
    expect(css).toContain('\n.dark {');

    const expectedTokens = [
      '--primary:',
      '--primary-hover:',
      '--primary-foreground:',
      '--ring:',
      '--accent-soft:',
      '--accent-border:',
      '--primary-rgb:',
      '--glow-primary:',
      '--glow-primary-soft:',
      '--chart-1:',
      '--sidebar-primary:',
      '--sidebar-primary-foreground:',
      '--sidebar-ring:',
      '--ticket-pasture:',
      '--ticket-pasture-ink:',
      '--success:',
      '--tech-green:',
      '--tech-green-dark:',
      '--laper-dither-green-fill:',
      '--laper-dither-green-line:',
      '--laper-dither-green-star:',
    ];
    for (const token of expectedTokens) {
      expect(css).toContain(token);
    }
  });

  it('is SSR-safe when document is unavailable', () => {
    const palette = applyThemeAccent('#c2185b');
    expect(palette.sourceHex).toBe('#c2185b');
    expect(() => resetThemeAccent()).not.toThrow();
  });

  it('injects, updates, resets <style data-laper-theme-accent> and notifies dither-kit palette', () => {
    const { doc, win, headChildren, dispatched } = createMockDom();
    const prevWindow = globalThis.window;
    (globalThis as unknown as { window: Window }).window = win;

    try {
      const startVersion = getPaletteVersion();
      let chartNotifications = 0;
      const unsubscribe = subscribePaletteChange(() => {
        chartNotifications += 1;
      });

      const first = applyThemeAccent('#1565c0', doc);
      expect(headChildren.length).toBe(1);
      expect(headChildren[0]!.getAttribute(THEME_ACCENT_STYLE_ATTR)).toBe('#1565c0');
      expect(headChildren[0]!.textContent).toContain(`--primary: ${first.light.primary};`);
      expect(headChildren[0]!.textContent).toContain(`--primary: ${first.dark.primary};`);
      expect(dispatched.length).toBe(1);
      expect(dispatched[0]!.type).toBe(THEME_ACCENT_CHANGE_EVENT);
      expect(dispatched[0]!.detail).toEqual(first);
      expect(chartNotifications).toBe(1);
      expect(getPaletteVersion()).toBe(startVersion + 1);

      // Re-applying updates the existing style element in place without duplicates
      const second = applyThemeAccent('#ffd700', doc);
      expect(headChildren.length).toBe(1);
      expect(headChildren[0]!.getAttribute(THEME_ACCENT_STYLE_ATTR)).toBe('#ffd700');
      expect(headChildren[0]!.textContent).toContain(`--primary: ${second.light.primary};`);
      expect(chartNotifications).toBe(2);
      expect(getPaletteVersion()).toBe(startVersion + 2);

      // Resetting removes the style tag and triggers chart invalidation
      resetThemeAccent(doc);
      expect(headChildren.length).toBe(0);
      expect(dispatched[dispatched.length - 1]!.type).toBe(THEME_ACCENT_CHANGE_EVENT);
      expect(dispatched[dispatched.length - 1]!.detail).toBeNull();
      expect(chartNotifications).toBe(3);
      expect(getPaletteVersion()).toBe(startVersion + 3);

      unsubscribe();
    } finally {
      (globalThis as unknown as { window: Window | undefined }).window = prevWindow;
    }
  });
});
