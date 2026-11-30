/**
 * [INPUT]: react (createContext, useContext) · ./palette (DitherSeed) · ./scales (ChartDataRow)
 * [OUTPUT]: CommonChartContextValue · CommonChartTooltipItem · CommonChartContext · useCommonChart
 * [POS]: packages/laper-design/src/charts/dither-kit/common-context.tsx — shared contract for Legend & Tooltip
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

'use client';

import { createContext, useContext } from 'react';
import type { DitherSeed } from './palette';
import type { ChartDataRow } from './scales';

export interface CommonChartTooltipItem {
  name: string;
  label: string;
  value: number;
  seed: DitherSeed;
  dimmed: boolean;
}

export interface CommonChartContextValue {
  names: string[];
  labelOf: (name: string) => string;
  seedOf: (name: string) => DitherSeed;
  selectedDataKey: string | null;
  selectDataKey: (key: string | null) => void;
  focusDataKey: string | null;
  setFocusDataKey: (key: string | null) => void;
  hoverIndex: number | null;
  ready: boolean;
  tooltipLeft: number;
  tooltipTop: number;
  heading: (index: number, labelKey?: string) => string | null;
  rowAt: (index: number) => ChartDataRow | null;
  itemsAt: (index: number) => CommonChartTooltipItem[];
}

export const CommonChartContext = createContext<CommonChartContextValue | null>(null);

export function useCommonChart(): CommonChartContextValue {
  const ctx = useContext(CommonChartContext);
  if (!ctx) {
    throw new Error('<Legend /> / <Tooltip /> must be used within a chart root.');
  }
  return ctx;
}
