import { describe, expect, it } from 'bun:test';
import {
  clearPaletteCache,
  getPaletteVersion,
  seedOfColor,
  subscribePaletteChange,
} from '../charts/dither-kit/palette';

describe('charts/dither-kit/palette', () => {
  it('returns SSR-safe fallback seed when document is unavailable', () => {
    const seed = seedOfColor('green');
    expect(seed.fill).toEqual([92, 92, 100]);
    expect(seed.line).toEqual([140, 140, 150]);
    expect(seed.star).toEqual([165, 165, 175]);
  });

  it('increments paletteVersion and notifies subscribers on clearPaletteCache', () => {
    const startVersion = getPaletteVersion();
    let notifications = 0;
    const unsubscribe = subscribePaletteChange(() => {
      notifications += 1;
    });

    clearPaletteCache();
    expect(getPaletteVersion()).toBe(startVersion + 1);
    expect(notifications).toBe(1);

    unsubscribe();
    clearPaletteCache();
    expect(getPaletteVersion()).toBe(startVersion + 2);
    expect(notifications).toBe(1);
  });
});
