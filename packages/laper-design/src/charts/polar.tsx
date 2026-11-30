/**
 * [INPUT]: ./dither-kit/* polar engine · ./use-dither-motion · ./cartesian (ChartLabels)
 * [OUTPUT]: PieChart · RadarChart · Pie · Radar · RadarFrame · Legend · ChartTooltip
 * [POS]: packages/laper-design/src/charts/polar.tsx — decoupled polar chart facade with optional labels prop
 * [SOURCE]: facade over vendored Boring-Software-Inc/dither-kit (MIT) — see ./dither-kit/VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

import type { ChartLabels } from './cartesian';
import { Legend, type LegendProps } from './dither-kit/legend';
import { Pie, type PieProps } from './dither-kit/pie';
import { type DitherPieChartProps, PieChart as DitherPieChart } from './dither-kit/pie-chart';
import { Radar, type RadarProps } from './dither-kit/radar';
import {
  type DitherRadarChartProps,
  RadarChart as DitherRadarChart,
} from './dither-kit/radar-chart';
import { RadarFrame } from './dither-kit/radar-frame';
import {
  type ChartTooltipProps,
  type ChartTooltipRenderArgs,
  type ChartTooltipVariant,
  Tooltip as ChartTooltip,
} from './dither-kit/tooltip';
import { useDitherMotion } from './use-dither-motion';

const DEFAULT_ARIA_LABEL = 'Data chart';

function resolveAriaLabel(ariaLabel?: string, labels?: ChartLabels): string {
  return ariaLabel ?? labels?.ariaLabel ?? DEFAULT_ARIA_LABEL;
}

export interface PieChartProps extends DitherPieChartProps {
  labels?: ChartLabels;
}

export interface RadarChartProps extends DitherRadarChartProps {
  labels?: ChartLabels;
}

export function PieChart({
  replayToken,
  animate,
  animationDuration,
  bloom,
  bloomOnHover,
  ariaLabel,
  labels,
  ...props
}: PieChartProps) {
  const motion = useDitherMotion(replayToken, {
    animate,
    animationDuration,
    bloom,
    bloomOnHover,
  });
  return (
    <DitherPieChart
      {...motion}
      {...props}
      ariaLabel={resolveAriaLabel(ariaLabel, labels)}
    />
  );
}

export function RadarChart({
  replayToken,
  animate,
  animationDuration,
  bloom,
  bloomOnHover,
  ariaLabel,
  labels,
  ...props
}: RadarChartProps) {
  const motion = useDitherMotion(replayToken, {
    animate,
    animationDuration,
    bloom,
    bloomOnHover,
  });
  return (
    <DitherRadarChart
      {...motion}
      {...props}
      ariaLabel={resolveAriaLabel(ariaLabel, labels)}
    />
  );
}

export {
  ChartTooltip,
  Legend,
  Pie,
  Radar,
  RadarFrame,
  type ChartTooltipProps,
  type ChartTooltipRenderArgs,
  type ChartTooltipVariant,
  type LegendProps,
  type PieProps,
  type RadarProps,
};
