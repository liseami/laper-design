import { describe, expect, it } from 'bun:test';
import {
  LAPER_ORANGE,
  getAllColorHexes,
  getColorByHex,
  getColorByIndex,
  getColorByStringSeed,
  getColorCount,
  getNearestColor,
  getNextDifferentColor,
  getRandomColor,
  getSmartColor,
  hashStringToColorIndex,
  laperColors,
  laperColorsSortedByHue,
  reorderColorsByUsage,
} from '../tokens';

describe('tokens/colors', () => {
  it('defines a 37-color harmonic spectrum with a matching hue-sorted bijection', () => {
    expect(laperColors.length).toBe(37);
    expect(getColorCount()).toBe(37);
    expect(laperColorsSortedByHue.length).toBe(37);

    const baseIds = new Set(laperColors.map((c) => c.id));
    const sortedIds = new Set(laperColorsSortedByHue.map((c) => c.id));
    expect(baseIds.size).toBe(37);
    expect(sortedIds.size).toBe(37);
    for (const id of baseIds) {
      expect(sortedIds.has(id)).toBe(true);
    }

    for (const color of laperColors) {
      expect(color.hex).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(color.i18nKey).toBe(color.id);
      expect(color.name.length).toBeGreaterThan(0);
      expect(color.hsl.h).toBeGreaterThanOrEqual(0);
      expect(color.hsl.h).toBeLessThanOrEqual(360);
      expect(color.hsl.s).toBeGreaterThanOrEqual(0);
      expect(color.hsl.s).toBeLessThanOrEqual(100);
      expect(color.hsl.l).toBeGreaterThanOrEqual(0);
      expect(color.hsl.l).toBeLessThanOrEqual(100);
    }
  });

  it('derives LAPER_ORANGE from burnt_orange and exposes all hexes', () => {
    expect(LAPER_ORANGE).toBe('#E65100');
    const hexes = getAllColorHexes();
    expect(hexes.length).toBe(37);
    expect(hexes[0]).toBe('#1a4a35');
    expect(hexes).toContain(LAPER_ORANGE);
  });

  it('looks up colors case-insensitively and handles invalid hexes', () => {
    expect(getColorByHex('#1A4A35')?.id).toBe('racing_green');
    expect(getColorByHex('#e65100')?.id).toBe('burnt_orange');
    expect(getColorByHex('#123456')).toBeNull();
    expect(getColorByHex('')).toBeNull();
  });

  it('finds the nearest spectrum color via RGB Euclidean distance', () => {
    expect(getNearestColor('#1a4a35')?.id).toBe('racing_green');
    // Slightly perturbed pure red should match one of the red family colors
    const nearRed = getNearestColor('#ff0000');
    expect(nearRed).not.toBeNull();
    expect(['scarlet', 'signal_red', 'ferrari_red', 'crimson_blood']).toContain(nearRed!.id);
    // Slightly perturbed pure gold
    expect(getNearestColor('#ffe010')?.id).toBe('oscar_gold');
    // Invalid inputs return null
    expect(getNearestColor('#xyz')).toBeNull();
    expect(getNearestColor('#gggggg')).toBeNull();
  });

  it('wraps indices safely and cycles to the next distinct color', () => {
    expect(getColorByIndex(0).id).toBe('racing_green');
    expect(getColorByIndex(37).id).toBe('racing_green');
    expect(getColorByIndex(-1).id).toBe(laperColors[36]!.id);

    expect(getNextDifferentColor('#1a4a35').id).toBe('british_green');
    expect(getNextDifferentColor(laperColors[36]!.hex).id).toBe('racing_green');
    expect(getNextDifferentColor(null).id).toBe('racing_green');
  });

  it('hashes strings deterministically to valid spectrum colors', () => {
    const idxA = hashStringToColorIndex('Alice');
    const idxA2 = hashStringToColorIndex('Alice');
    expect(idxA).toBe(idxA2);
    expect(idxA).toBeGreaterThanOrEqual(0);
    expect(idxA).toBeLessThan(37);
    expect(hashStringToColorIndex('')).toBe(0);

    const colorA = getColorByStringSeed('Character: Detective Noir');
    expect(colorA).toBe(getColorByStringSeed('Character: Detective Noir'));
    expect(getColorByHex(colorA)).not.toBeNull();
  });

  it('excludes requested hex in getRandomColor', () => {
    for (let i = 0; i < 30; i++) {
      expect(getRandomColor('#1a4a35').hex.toLowerCase()).not.toBe('#1a4a35');
    }
  });

  it('prefers unused colors and maximizes distance from lastColorHex in getSmartColor', () => {
    // No last color -> first unused
    expect(getSmartColor(['#1a4a35'], null).id).toBe('british_green');

    // With dark racing green as last color, brightest distant color (oscar_gold) should win
    const picked = getSmartColor(['#1a4a35'], '#1a4a35');
    expect(picked.hex.toLowerCase()).not.toBe('#1a4a35');
    expect(picked.id).toBe('oscar_gold');

    // When all colors are used, still picks the maximally distant candidate
    const allHexes = getAllColorHexes();
    const fallback = getSmartColor(allHexes, '#1a4a35');
    expect(fallback.id).toBe('oscar_gold');
  });

  it('reorders colors placing unused colors before used colors', () => {
    const used = ['#1a4a35', '#E65100'];
    const reordered = reorderColorsByUsage(used);
    expect(reordered.length).toBe(37);
    expect(reordered.slice(-2).map((c) => c.hex.toLowerCase())).toEqual([
      '#1a4a35',
      '#e65100',
    ]);
  });
});
