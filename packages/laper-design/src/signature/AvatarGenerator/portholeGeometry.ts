/**
 * [INPUT]: Pure superellipse geometry math (zero runtime dependencies)
 * [OUTPUT]: PORTHOLE geometry tokens, portholeBox, portholePath, insetRect, gradientLine, Box, Rect
 * [POS]: packages/laper-design/src/signature/AvatarGenerator/portholeGeometry.ts
 * [PROTOCOL]: Update this header on change.
 */

export interface Box {
  width: number;
  height: number;
}

export interface Rect extends Box {
  x: number;
  y: number;
}

export const PORTHOLE = {
  aspect: 0.9202454,
  exponent: 4.5,
  segments: 128,
  personFrame: 0.02,
  light: 0.55,
  personLight: 0.5,
  frameAngle: 145,
  shadowY: 0.045,
  shadowBlur: 0.12,
  hairline: 0.5,
  bevel: 1,
} as const;

const round2 = (v: number) => +v.toFixed(2);

export function portholeBox(size: number): Box {
  const height = Math.max(1, size);
  return {
    width: round2(height * PORTHOLE.aspect),
    height: round2(height),
  };
}

export const insetRect = (r: Rect, d: number): Rect => ({
  x: r.x + d,
  y: r.y + d,
  width: Math.max(0, r.width - d * 2),
  height: Math.max(0, r.height - d * 2),
});

const portholeCache = new Map<string, string>();

export function portholePath({ x, y, width, height }: Rect): string {
  const key = `${round2(x)},${round2(y)},${round2(width)},${round2(height)}`;
  const hit = portholeCache.get(key);
  if (hit !== undefined) return hit;

  const e = PORTHOLE.exponent;
  const count = PORTHOLE.segments;
  const a = width / 2;
  const b = height / 2;
  const cx = x + a;
  const cy = y + b;
  if (a <= 0 || b <= 0) return '';

  const p = Array.from({ length: count }, (_, i) => {
    const t = (i / count) * 2 * Math.PI;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const r = 1 / Math.pow(Math.pow(Math.abs(c) / a, e) + Math.pow(Math.abs(s) / b, e), 1 / e);
    return [cx + r * c, cy + r * s] as const;
  });

  let d = `M${round2(p[0]![0])} ${round2(p[0]![1])}`;
  for (let i = 0; i < count; i++) {
    const p0 = p[(i + count - 1) % count]!;
    const p1 = p[i]!;
    const p2 = p[(i + 1) % count]!;
    const p3 = p[(i + 2) % count]!;
    d += `C${round2(p1[0] + (p2[0] - p0[0]) / 6)} ${round2(p1[1] + (p2[1] - p0[1]) / 6)} ${round2(p2[0] - (p3[0] - p1[0]) / 6)} ${round2(p2[1] - (p3[1] - p1[1]) / 6)} ${round2(p2[0])} ${round2(p2[1])}`;
  }
  d += 'Z';

  if (portholeCache.size > 256) portholeCache.clear();
  portholeCache.set(key, d);
  return d;
}

export function gradientLine(degrees: number, r: Rect) {
  const t = degrees * (Math.PI / 180);
  const dx = Math.sin(t);
  const dy = -Math.cos(t);
  const half = (Math.abs(r.width * dx) + Math.abs(r.height * dy)) / 2;
  const mx = r.x + r.width / 2;
  const my = r.y + r.height / 2;
  return {
    x1: round2(mx - dx * half),
    y1: round2(my - dy * half),
    x2: round2(mx + dx * half),
    y2: round2(my + dy * half),
  };
}
