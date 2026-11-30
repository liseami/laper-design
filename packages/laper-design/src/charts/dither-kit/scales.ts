/**
 * [INPUT]: d3-scale (scaleBand, scaleLinear, scalePoint) · d3-shape (stack, stackOffsetExpand)
 * [OUTPUT]: StackType · ChartDataRow · SeriesBand · computeBands · buildXScale · buildBandScale · indexAtBand · buildYScale · nearestIndex
 * [POS]: packages/laper-design/src/charts/dither-kit/scales.ts — pure cartesian geometry helpers
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

import {
  type ScaleBand,
  type ScaleLinear,
  type ScalePoint,
  scaleBand,
  scaleLinear,
  scalePoint,
} from 'd3-scale';
import { stack as d3Stack, stackOffsetExpand } from 'd3-shape';

export type StackType = 'default' | 'stacked' | 'percent';
export type ChartDataRow = Record<string, unknown>;
export type SeriesBand = [number, number];

const num = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : 0;

export function computeBands(
  data: readonly ChartDataRow[],
  keys: readonly string[],
  stackType: StackType,
): { bands: Record<string, SeriesBand[]>; max: number } {
  if (stackType === 'default') {
    const bands: Record<string, SeriesBand[]> = {};
    let max = 0;
    for (const key of keys) {
      bands[key] = data.map((row) => {
        const v = num(row[key]);
        if (v > max) max = v;
        return [0, v];
      });
    }
    return { bands, max: max || 1 };
  }

  const generator = d3Stack<ChartDataRow>()
    .keys(keys)
    .value((row, key) => num(row[key]));

  if (stackType === 'percent') {
    generator.offset(stackOffsetExpand);
  }

  const series = generator([...data]);

  const bands: Record<string, SeriesBand[]> = {};
  let max = 0;
  series.forEach((layer) => {
    bands[layer.key] = layer.map((point) => {
      if (point[1] > max) max = point[1];
      return [point[0], point[1]];
    });
  });
  return { bands, max: max || 1 };
}

export function buildXScale(length: number, plotWidth: number): ScalePoint<number> {
  return scalePoint<number>()
    .domain(Array.from({ length }, (_, i) => i))
    .range([0, plotWidth]);
}

export function buildBandScale(length: number, plotWidth: number): ScaleBand<number> {
  return scaleBand<number>()
    .domain(Array.from({ length }, (_, i) => i))
    .range([0, plotWidth])
    .paddingInner(0.28)
    .paddingOuter(0.18);
}

export function indexAtBand(px: number, length: number, plotWidth: number): number {
  if (length <= 0 || plotWidth <= 0) return 0;
  const t = Math.max(0, Math.min(0.999, px / plotWidth));
  return Math.min(length - 1, Math.floor(t * length));
}

export function buildYScale(max: number, plotHeight: number): ScaleLinear<number, number> {
  return scaleLinear().domain([0, max]).nice().range([plotHeight, 0]);
}

export function nearestIndex(px: number, length: number, plotWidth: number): number {
  if (length <= 1 || plotWidth <= 0) return 0;
  const t = Math.max(0, Math.min(1, px / plotWidth));
  return Math.round(t * (length - 1));
}
