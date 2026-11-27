/**
 * [INPUT]: Pure deterministic math (FNV-1a 32-bit, xorshift32, cubic Bezier flourish)
 * [OUTPUT]: receiptHash, receiptSerial, normalizeReceiptSeed, generateBarcodeBars, generateFlourishPath, BARCODE_BARS, INK_JITTER, INK_BLEED, INK_BLEED_ALPHA, INK_RAG, BarcodeBarSpec, BarcodeLayout
 * [POS]: packages/laper-design/src/signature/Receipt/receiptCore.ts
 * [PROTOCOL]: Update this header on change.
 */

export const BARCODE_BARS = 56;
export const INK_JITTER = 0.3;
export const INK_BLEED = 0.5;
export const INK_BLEED_ALPHA = 0.22;
export const INK_RAG = 1.0;

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;
const GOLDEN_RATIO_32 = 0x9e3779b9;
const SIGN_SWAY = 0.06;

const utf8Encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;

function toUtf8Bytes(text: string): Uint8Array {
  if (utf8Encoder) return utf8Encoder.encode(text);
  const out: number[] = [];
  for (let i = 0; i < text.length; i += 1) {
    out.push(text.charCodeAt(i) & 0xff);
  }
  return new Uint8Array(out);
}

/** Deterministic FNV-1a 32-bit hash returning an unsigned 32-bit integer. */
export function receiptHash(text: string): number {
  const bytes = toUtf8Bytes(text);
  let h = FNV_OFFSET;
  for (let i = 0; i < bytes.length; i += 1) {
    h ^= bytes[i]!;
    h = Math.imul(h, FNV_PRIME) >>> 0;
  }
  return h >>> 0;
}

/** 6-digit uppercase hex receipt serial derived from the low 24 bits of receiptHash. */
export function receiptSerial(text: string): string {
  return (receiptHash(text) & 0xffffff).toString(16).toUpperCase().padStart(6, '0');
}

/** Normalize a string or numeric seed into an unsigned 32-bit seed. */
export function normalizeReceiptSeed(seed: string | number): number {
  return typeof seed === 'number' ? seed >>> 0 : receiptHash(seed);
}

function createXorshift(seed: number): () => number {
  let state = (seed | 1) >>> 0;
  return () => {
    state = (state ^ ((state << 13) >>> 0)) >>> 0;
    state = (state ^ (state >>> 17)) >>> 0;
    state = (state ^ ((state << 5) >>> 0)) >>> 0;
    return state;
  };
}

function rotateLeft32(val: number, bits: number): number {
  return ((val << bits) | (val >>> (32 - bits))) >>> 0;
}

export interface BarcodeBarSpec {
  x: number;
  w: number;
  index: number;
  inkAlpha: number;
  ragTop: number;
  ragBottom: number;
}

export interface BarcodeLayout {
  bars: BarcodeBarSpec[];
  totalSpan: number;
}

/** Generate deterministic barcode geometry with decoupled ink-grain stream. */
export function generateBarcodeBars(seedInput: string | number, barCount = BARCODE_BARS): BarcodeLayout {
  const seed = normalizeReceiptSeed(seedInput);
  const next = createXorshift(seed);
  const grain = createXorshift((rotateLeft32(seed, 16) ^ GOLDEN_RATIO_32) >>> 0);
  const unitRand = () => (grain() & 0xffff) / 0xffff;

  const bars: BarcodeBarSpec[] = [];
  let cursor = 0;

  for (let i = 0; i < barCount; i += 1) {
    const bar = 1 + (next() & 3);
    const gap = 1 + (next() & 3);
    const inkAlpha = 1 - INK_JITTER * unitRand();
    const ragTop = INK_RAG * unitRand();
    const ragBottom = INK_RAG * unitRand();
    bars.push({ x: cursor, w: bar, index: i, inkAlpha, ragTop, ragBottom });
    cursor += bar + gap;
  }

  return { bars, totalSpan: Math.max(1, cursor) };
}

/** Generate a deterministic handwritten flourish SVG path centered at (50, 24) in a 100x48 viewBox. */
export function generateFlourishPath(seedInput: string | number): string {
  const seed = normalizeReceiptSeed(seedInput);
  const w = 100;
  const h = 48;
  const cx = w / 2;
  const cy = h / 2;
  const sway = (bits: number) => ((bits & 0xff) / 127.5 - 1) * SIGN_SWAY;
  const loopDx = sway(seed) * w;
  const tailDy = sway(seed >>> 8) * h;

  const pt = (nx: number, ny: number, dx = 0, dy = 0) =>
    `${(cx + nx * w + dx).toFixed(2)} ${(cy + ny * h + dy).toFixed(2)}`;

  return [
    `M ${pt(-0.46, 0.30)}`,
    `C ${pt(-0.12, 0.34, loopDx, 0)}, ${pt(-0.40, -0.10)}, ${pt(-0.30, 0.52)}`,
    `C ${pt(0.04, 0.24, loopDx, 0)}, ${pt(0.02, 0.50)}, ${pt(-0.20, 0.14)}`,
    `C ${pt(0.38, 0.36, 0, tailDy)}, ${pt(0.16, 0.30)}, ${pt(0.28, 0.44)}`,
    `M ${pt(0.28, 0.10)}`,
    `L ${pt(0.34, 0.20)}`,
    `L ${pt(0.47, -0.06)}`,
  ].join(' ');
}
