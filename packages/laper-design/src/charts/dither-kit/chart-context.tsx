/**
 * [INPUT]: react · d3-scale · ./common-context · ./dither-paint · ./palette · ./scales · ./use-chart-dimensions
 * [OUTPUT]: ChartConfig · ChartMargins · CartesianChartType · SeriesSpec · ChartContextValue · ChartContext · useChart · useChartPart · useRevision · useChartController
 * [POS]: packages/laper-design/src/charts/dither-kit/chart-context.tsx — cartesian chart state controller
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

import type { ScaleLinear } from 'd3-scale';
import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from 'react';
import type { CommonChartContextValue } from './common-context';
import type { BloomInput, DitherVariant } from './dither-paint';
import {
  type DitherColor,
  type DitherSeed,
  getPaletteVersion,
  seedOfColor,
  subscribePaletteChange,
} from './palette';
import {
  buildBandScale,
  buildXScale,
  buildYScale,
  type ChartDataRow,
  computeBands,
  indexAtBand,
  nearestIndex,
  type SeriesBand,
  type StackType,
} from './scales';
import type { ChartDimensions } from './use-chart-dimensions';

export type CartesianChartType = 'area' | 'line' | 'bar';
export type AnyChartType = CartesianChartType | 'pie' | 'radar';

export interface ChartSeriesConfig {
  label?: string;
  color?: DitherColor | string;
}

export type ChartConfig = Record<string, ChartSeriesConfig>;

export interface ChartMargins {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface SeriesSpec {
  dataKey: string;
  kind: 'area' | 'line' | 'bar';
  variant: DitherVariant;
  strokeVariant: 'solid' | 'dashed';
}

export interface ChartControllerInput {
  chartType: CartesianChartType;
  data: readonly ChartDataRow[];
  config: ChartConfig;
  stackType: StackType;
  dimensions: ChartDimensions;
  margins: ChartMargins;
  animate?: boolean;
  animationDuration?: number;
  replayToken?: string | number;
  markerIndex?: number | null;
  hovered?: boolean;
  bloom?: BloomInput;
  bloomOnHover?: boolean;
  defaultSelectedDataKey?: string | null;
  onSelectionChange?: (key: string | null) => void;
}

export interface ChartContextValue {
  chartType: CartesianChartType;
  config: ChartConfig;
  configKeys: string[];
  data: readonly ChartDataRow[];
  dataLength: number;
  stackType: StackType;
  margins: ChartMargins;
  plot: { width: number; height: number };
  ready: boolean;
  xCenter: (i: number) => number;
  bandwidth: number;
  indexAtX: (px: number) => number;
  barSlot: (i: number, si: number, n: number) => { x: number; width: number };
  y: ScaleLinear<number, number>;
  bands: Record<string, SeriesBand[]>;
  max: number;
  selectedDataKey: string | null;
  selectDataKey: (key: string | null) => void;
  focusDataKey: string | null;
  setFocusDataKey: (key: string | null) => void;
  hoverIndex: number | null;
  setHoverIndex: (index: number | null) => void;
  markerIndex: number | null;
  cursorX: number;
  setCursorX: (x: number) => void;
  isMouseInChart: boolean;
  setMouseInChart: (inside: boolean) => void;
  hovered: boolean;
  bloom: BloomInput;
  bloomOnHover: boolean;
  seriesSpecs: Record<string, SeriesSpec>;
  registerSeries: (spec: SeriesSpec) => void;
  unregisterSeries: (dataKey: string) => void;
  animate: boolean;
  animationDuration: number;
  revision: number;
  entranceDone: boolean;
  markEntranceDone: () => void;
  seedOf: (key: string) => DitherSeed;
  common: CommonChartContextValue;
}

const ChartContext = createContext<ChartContextValue | null>(null);

const ROOT_OF: Record<AnyChartType, string> = {
  area: '<AreaChart />',
  bar: '<BarChart />',
  line: '<LineChart />',
  pie: '<PieChart />',
  radar: '<RadarChart />',
};

export function useChart(): ChartContextValue {
  const ctx = useContext(ChartContext);
  if (!ctx) {
    throw new Error('Chart parts must be used within a chart root (e.g. <AreaChart />).');
  }
  return ctx;
}

export function useChartPart(
  part: string,
  kind?: CartesianChartType | readonly CartesianChartType[],
): ChartContextValue {
  const ctx = useContext(ChartContext);
  if (!ctx) {
    const first = Array.isArray(kind) ? kind[0] : kind;
    const where = first ? ROOT_OF[first as AnyChartType] : 'a chart root';
    throw new Error(`<${part} /> must be used within ${where}.`);
  }
  if (kind) {
    const allowed: readonly CartesianChartType[] = Array.isArray(kind) ? kind : [kind];
    if (!allowed.includes(ctx.chartType)) {
      throw new Error(
        `<${part} /> is not valid inside ${ROOT_OF[ctx.chartType]} — it belongs in ${allowed
          .map((k) => ROOT_OF[k])
          .join(' or ')}.`,
      );
    }
  }
  return ctx;
}

export { ChartContext };

export function useRevision(data: readonly ChartDataRow[], token: string | number): number {
  const [prev, setPrev] = useState({ data, token, revision: 0 });
  if (prev.data !== data || prev.token !== token) {
    const next = { data, token, revision: prev.revision + 1 };
    setPrev(next);
    return next.revision;
  }
  return prev.revision;
}

export function useChartController({
  chartType,
  data,
  config,
  stackType,
  dimensions,
  margins,
  animate = true,
  animationDuration = 900,
  replayToken = 0,
  markerIndex = null,
  hovered = false,
  bloom = 'off',
  bloomOnHover = false,
  defaultSelectedDataKey = null,
  onSelectionChange,
}: ChartControllerInput): ChartContextValue {
  const configKeys = useMemo(() => Object.keys(config), [config]);
  const revision = useRevision(data, replayToken);

  const [selectedDataKey, setSelectedDataKey] = useState<string | null>(defaultSelectedDataKey);
  const [focusDataKey, setFocusDataKey] = useState<string | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [cursorX, setCursorX] = useState(0);
  const [isMouseInChart, setMouseInChart] = useState(false);
  const [seriesSpecs, setSeriesSpecs] = useState<Record<string, SeriesSpec>>({});

  const registerSeries = useCallback((spec: SeriesSpec) => {
    setSeriesSpecs((prev) => {
      const cur = prev[spec.dataKey];
      return cur &&
        cur.kind === spec.kind &&
        cur.variant === spec.variant &&
        cur.strokeVariant === spec.strokeVariant
        ? prev
        : { ...prev, [spec.dataKey]: spec };
    });
  }, []);

  const unregisterSeries = useCallback((dataKey: string) => {
    setSeriesSpecs((prev) => {
      if (!(dataKey in prev)) return prev;
      const next = { ...prev };
      delete next[dataKey];
      return next;
    });
  }, []);

  const selectDataKey = useCallback(
    (key: string | null) => {
      setSelectedDataKey(key);
      onSelectionChange?.(key);
    },
    [onSelectionChange],
  );

  const plotWidth = Math.max(0, dimensions.width - margins.left - margins.right);
  const plotHeight = Math.max(0, dimensions.height - margins.top - margins.bottom);
  const ready = plotWidth > 0 && plotHeight > 0;

  const [entrance, setEntrance] = useState({ revision, done: !animate });
  if (entrance.revision !== revision) {
    setEntrance({ revision, done: !animate });
  }
  const entranceDone = entrance.revision === revision ? entrance.done : !animate;
  const markEntranceDone = useCallback(() => {
    setEntrance({ revision, done: true });
  }, [revision]);

  const { bands, max } = useMemo(
    () => computeBands(data, configKeys, stackType),
    [data, configKeys, stackType],
  );

  const isBar = chartType === 'bar';
  const xPoint = useMemo(() => buildXScale(data.length, plotWidth), [data.length, plotWidth]);
  const xBand = useMemo(() => buildBandScale(data.length, plotWidth), [data.length, plotWidth]);
  const bandwidth = isBar ? xBand.bandwidth() : 0;
  const xCenter = useCallback(
    (i: number) => (isBar ? (xBand(i) ?? 0) + xBand.bandwidth() / 2 : (xPoint(i) ?? 0)),
    [isBar, xBand, xPoint],
  );
  const indexAtX = (px: number) =>
    isBar
      ? indexAtBand(px, data.length, plotWidth)
      : nearestIndex(px, data.length, plotWidth);

  const stacked = stackType === 'stacked' || stackType === 'percent';
  const barSlot = useCallback(
    (i: number, si: number, n: number) => {
      const center = xCenter(i);
      if (stacked) {
        const w = bandwidth * 0.9;
        return { x: center - w / 2, width: w };
      }
      const slot = bandwidth / Math.max(n, 1);
      return {
        x: center - bandwidth / 2 + si * slot + slot * 0.08,
        width: slot * 0.84,
      };
    },
    [bandwidth, stacked, xCenter],
  );
  const y = useMemo(() => buildYScale(max, plotHeight), [max, plotHeight]);

  const paletteVersion = useSyncExternalStore(
    subscribePaletteChange,
    getPaletteVersion,
    () => 0,
  );

  const seedOf = useCallback(
    (key: string) => seedOfColor(config[key]?.color ?? 'grey'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config, paletteVersion],
  );

  const common: CommonChartContextValue = {
    names: configKeys,
    labelOf: (n) => config[n]?.label ?? n,
    seedOf,
    selectedDataKey,
    selectDataKey,
    focusDataKey,
    setFocusDataKey,
    hoverIndex,
    ready,
    tooltipLeft: Math.max(48, Math.min(plotWidth + margins.left - 48, cursorX)),
    tooltipTop: (() => {
      const floor = margins.top + 44;
      if (hoverIndex == null) return floor;
      let minY = Number.POSITIVE_INFINITY;
      for (const key of configKeys) {
        const b = bands[key]?.[hoverIndex];
        if (b) minY = Math.min(minY, y(b[1]));
      }
      if (!Number.isFinite(minY)) return floor;
      return Math.max(floor, margins.top + minY);
    })(),
    heading: (i, labelKey) => (labelKey ? String(data[i]?.[labelKey] ?? '') : null),
    rowAt: (i) => data[i] ?? null,
    itemsAt: (i) =>
      configKeys.map((name) => {
        const raw = data[i]?.[name];
        const emphasis = selectedDataKey ?? focusDataKey;
        return {
          name,
          label: config[name]?.label ?? name,
          value: typeof raw === 'number' ? raw : 0,
          seed: seedOf(name),
          dimmed: emphasis !== null && emphasis !== name,
        };
      }),
  };

  return {
    chartType,
    config,
    configKeys,
    data,
    dataLength: data.length,
    stackType,
    margins,
    plot: { width: plotWidth, height: plotHeight },
    ready,
    xCenter,
    bandwidth,
    indexAtX,
    barSlot,
    y,
    bands,
    max,
    selectedDataKey,
    selectDataKey,
    focusDataKey,
    setFocusDataKey,
    hoverIndex,
    setHoverIndex,
    markerIndex,
    cursorX,
    setCursorX,
    isMouseInChart,
    setMouseInChart,
    hovered,
    bloom,
    bloomOnHover,
    seriesSpecs,
    registerSeries,
    unregisterSeries,
    animate,
    animationDuration,
    revision,
    entranceDone,
    markEntranceDone,
    seedOf,
    common,
  };
}
