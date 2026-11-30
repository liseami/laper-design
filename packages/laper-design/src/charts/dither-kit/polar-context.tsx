/**
 * [INPUT]: react · ./chart-context · ./common-context · ./dither-paint · ./palette · ./polar · ./scales · ./use-chart-dimensions
 * [OUTPUT]: PolarChartType · PolarContextValue · PolarChartContext · usePolarChart · usePolarPart · usePolarController
 * [POS]: packages/laper-design/src/charts/dither-kit/polar-context.tsx — polar chart state controller
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

'use client';

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from 'react';
import { type ChartConfig, type ChartMargins, useRevision } from './chart-context';
import type { CommonChartContextValue } from './common-context';
import type { BloomInput, DitherVariant } from './dither-paint';
import {
  type DitherSeed,
  getPaletteVersion,
  seedOfColor,
  subscribePaletteChange,
} from './palette';
import { type PieSlice, pieSlices, type RadarAxis, radarAxes } from './polar';
import type { ChartDataRow } from './scales';
import type { ChartDimensions } from './use-chart-dimensions';

export type PolarChartType = 'pie' | 'radar';

const ROOT_OF: Record<PolarChartType, string> = {
  pie: '<PieChart />',
  radar: '<RadarChart />',
};

export interface PolarControllerInput {
  chartType: PolarChartType;
  data: readonly ChartDataRow[];
  config: ChartConfig;
  dataKey: string;
  nameKey: string;
  innerRadiusRatio: number;
  dimensions: ChartDimensions;
  margins: ChartMargins;
  animate?: boolean;
  animationDuration?: number;
  replayToken?: string | number;
  bloom?: BloomInput;
  bloomOnHover?: boolean;
  defaultSelectedDataKey?: string | null;
  onSelectionChange?: (key: string | null) => void;
}

export interface PolarContextValue {
  chartType: PolarChartType;
  config: ChartConfig;
  configKeys: string[];
  data: readonly ChartDataRow[];
  dataLength: number;
  ready: boolean;
  plot: { width: number; height: number };
  margins: ChartMargins;
  center: { x: number; y: number };
  outerRadius: number;
  innerRadius: number;
  animate: boolean;
  animationDuration: number;
  revision: number;
  bloom: BloomInput;
  bloomOnHover: boolean;
  seedOf: (key: string) => DitherSeed;
  variantOf: (key: string) => DitherVariant;
  registerVariant: (key: string, variant: DitherVariant) => void;
  unregisterVariant: (key: string) => void;
  selectedDataKey: string | null;
  selectDataKey: (key: string | null) => void;
  focusDataKey: string | null;
  setFocusDataKey: (key: string | null) => void;
  hoverIndex: number | null;
  setHoverIndex: (index: number | null) => void;
  setCursor: (px: number, py: number) => void;
  isMouseInChart: boolean;
  setMouseInChart: (inside: boolean) => void;
  pie: PieSlice[] | null;
  radar: { axes: RadarAxis[]; max: number } | null;
  common: CommonChartContextValue;
}

const PolarChartContext = createContext<PolarContextValue | null>(null);

export function usePolarChart(): PolarContextValue {
  const ctx = useContext(PolarChartContext);
  if (!ctx) {
    throw new Error('Polar chart parts must be used within a polar chart root.');
  }
  return ctx;
}

export function usePolarPart(part: string, kind: PolarChartType): PolarContextValue {
  const ctx = useContext(PolarChartContext);
  if (!ctx) {
    throw new Error(`<${part} /> must be used within ${ROOT_OF[kind]}.`);
  }
  if (ctx.chartType !== kind) {
    throw new Error(
      `<${part} /> is not valid inside ${ROOT_OF[ctx.chartType]} — it belongs in ${ROOT_OF[kind]}.`,
    );
  }
  return ctx;
}

export { PolarChartContext };

export function usePolarController({
  chartType,
  data,
  config,
  dataKey,
  nameKey,
  innerRadiusRatio,
  dimensions,
  margins,
  animate = true,
  animationDuration = 900,
  replayToken = 0,
  bloom = 'off',
  bloomOnHover = false,
  defaultSelectedDataKey = null,
  onSelectionChange,
}: PolarControllerInput): PolarContextValue {
  const configKeys = useMemo(() => Object.keys(config), [config]);
  const revision = useRevision(data, replayToken);

  const [selectedDataKey, setSelectedDataKey] = useState<string | null>(defaultSelectedDataKey);
  const [focusDataKey, setFocusDataKey] = useState<string | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [cursorX, setCursorX] = useState(0);
  const [cursorY, setCursorY] = useState(0);
  const [isMouseInChart, setMouseInChart] = useState(false);
  const setCursor = useCallback((px: number, py: number) => {
    setCursorX(px);
    setCursorY(py);
  }, []);
  const [variants, setVariants] = useState<Record<string, DitherVariant>>({});

  const registerVariant = useCallback((key: string, variant: DitherVariant) => {
    setVariants((prev) => (prev[key] === variant ? prev : { ...prev, [key]: variant }));
  }, []);

  const unregisterVariant = useCallback((key: string) => {
    setVariants((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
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
  const pad = chartType === 'radar' ? 20 : 6;
  const outerRadius = Math.max(0, Math.min(plotWidth, plotHeight) / 2 - pad);
  const innerRadius = chartType === 'pie' ? outerRadius * innerRadiusRatio : 0;
  const centerX = plotWidth / 2;
  const centerY = plotHeight / 2;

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
  const variantOf = useCallback(
    (key: string): DitherVariant => variants[key] ?? variants['*'] ?? 'gradient',
    [variants],
  );

  const pie = useMemo(
    () => (chartType === 'pie' ? pieSlices(data, dataKey, nameKey) : null),
    [chartType, data, dataKey, nameKey],
  );

  const radar = useMemo(() => {
    if (chartType !== 'radar') return null;
    let max = 0;
    for (const row of data) {
      for (const key of configKeys) {
        const v = Number(row[key]) || 0;
        if (v > max) max = v;
      }
    }
    return { axes: radarAxes(data, nameKey), max: max || 1 };
  }, [chartType, configKeys, data, nameKey]);

  const common: CommonChartContextValue = (() => {
    const tooltipLeft = Math.max(48, Math.min(plotWidth + margins.left - 48, cursorX));
    const tooltipTop = Math.max(margins.top + 44, cursorY);
    const emphasis = selectedDataKey ?? focusDataKey;

    if (chartType === 'pie' && pie) {
      const names = pie.map((s) => s.name);
      return {
        names,
        tooltipTop,
        labelOf: (n) => config[n]?.label ?? n,
        seedOf,
        selectedDataKey,
        selectDataKey,
        focusDataKey,
        setFocusDataKey,
        hoverIndex,
        ready,
        tooltipLeft,
        heading: (i) => pie[i]?.name ?? null,
        rowAt: (i) => data[i] ?? null,
        itemsAt: (i) => {
          const s = pie[i];
          if (!s) return [];
          return [
            {
              name: s.name,
              label: config[s.name]?.label ?? s.name,
              value: s.value,
              seed: seedOf(s.name),
              dimmed: emphasis !== null && emphasis !== s.name,
            },
          ];
        },
      };
    }

    return {
      names: configKeys,
      tooltipTop,
      labelOf: (n) => config[n]?.label ?? n,
      seedOf,
      selectedDataKey,
      selectDataKey,
      focusDataKey,
      setFocusDataKey,
      hoverIndex,
      ready,
      tooltipLeft,
      heading: (i) => radar?.axes[i]?.label ?? null,
      rowAt: (i) => data[i] ?? null,
      itemsAt: (i) =>
        configKeys.map((name) => {
          const raw = data[i]?.[name];
          return {
            name,
            label: config[name]?.label ?? name,
            value: typeof raw === 'number' ? raw : 0,
            seed: seedOf(name),
            dimmed: emphasis !== null && emphasis !== name,
          };
        }),
    };
  })();

  return {
    chartType,
    config,
    configKeys,
    data,
    dataLength: data.length,
    ready,
    plot: { width: plotWidth, height: plotHeight },
    margins,
    center: { x: centerX, y: centerY },
    outerRadius,
    innerRadius,
    animate,
    animationDuration,
    revision,
    bloom,
    bloomOnHover,
    seedOf,
    variantOf,
    registerVariant,
    unregisterVariant,
    selectedDataKey,
    selectDataKey,
    focusDataKey,
    setFocusDataKey,
    hoverIndex,
    setHoverIndex,
    setCursor,
    isMouseInChart,
    setMouseInChart,
    pie,
    radar,
    common,
  };
}
