/**
 * [INPUT]: bun:test and ./receiptCore deterministic algorithms
 * [OUTPUT]: Unit tests for receiptHash, receiptSerial, normalizeReceiptSeed, generateBarcodeBars, generateFlourishPath
 * [POS]: packages/laper-design/src/signature/Receipt/receiptCore.test.ts
 * [PROTOCOL]: Update this header on change.
 */

import { describe, expect, test } from 'bun:test';
import {
  BARCODE_BARS,
  INK_JITTER,
  INK_RAG,
  generateBarcodeBars,
  generateFlourishPath,
  normalizeReceiptSeed,
  receiptHash,
  receiptSerial,
} from './receiptCore';

describe('Receipt receiptCore', () => {
  test('receiptHash produces deterministic unsigned 32-bit FNV-1a values', () => {
    const empty = receiptHash('');
    expect(empty).toBe(0x811c9dc5);

    const a = receiptHash('laper-receipt-001');
    const b = receiptHash('laper-receipt-001');
    const c = receiptHash('laper-receipt-002');
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThanOrEqual(0xffffffff);
  });

  test('receiptSerial returns a 6-char uppercase hexadecimal string', () => {
    const serial = receiptSerial('release-0.1.0');
    expect(serial).toMatch(/^[0-9A-F]{6}$/);
    expect(serial).toBe(receiptSerial('release-0.1.0'));
  });

  test('normalizeReceiptSeed handles string and negative/large numbers safely', () => {
    expect(normalizeReceiptSeed('abc')).toBe(receiptHash('abc'));
    expect(normalizeReceiptSeed(42)).toBe(42);
    expect(normalizeReceiptSeed(-1)).toBe(0xffffffff);
  });

  test('generateBarcodeBars is deterministic and respects bar geometry invariants', () => {
    const layoutA = generateBarcodeBars('ticket-42');
    const layoutB = generateBarcodeBars('ticket-42');
    const custom = generateBarcodeBars('ticket-42', 28);

    expect(layoutA.bars.length).toBe(BARCODE_BARS);
    expect(custom.bars.length).toBe(28);
    expect(layoutA).toEqual(layoutB);

    let prevX = -1;
    for (const bar of layoutA.bars) {
      expect(bar.x).toBeGreaterThan(prevX);
      expect(bar.w).toBeGreaterThanOrEqual(1);
      expect(bar.w).toBeLessThanOrEqual(4);
      expect(bar.inkAlpha).toBeGreaterThanOrEqual(1 - INK_JITTER);
      expect(bar.inkAlpha).toBeLessThanOrEqual(1);
      expect(bar.ragTop).toBeGreaterThanOrEqual(0);
      expect(bar.ragTop).toBeLessThanOrEqual(INK_RAG);
      expect(bar.ragBottom).toBeGreaterThanOrEqual(0);
      expect(bar.ragBottom).toBeLessThanOrEqual(INK_RAG);
      prevX = bar.x;
    }

    const last = layoutA.bars[layoutA.bars.length - 1]!;
    expect(layoutA.totalSpan).toBeGreaterThan(last.x + last.w);
  });

  test('generateFlourishPath returns deterministic cubic Bezier path with final tick', () => {
    const p1 = generateFlourishPath('director-cut');
    const p2 = generateFlourishPath('director-cut');
    const p3 = generateFlourishPath('producer-cut');

    expect(p1).toBe(p2);
    expect(p1).not.toBe(p3);
    expect(p1.startsWith('M ')).toBe(true);
    expect(p1).toContain(' C ');
    expect(p1).toContain(' L ');
  });
});
