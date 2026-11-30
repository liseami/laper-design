/**
 * [INPUT]: ./dither-kit/* cartesian engine · ./use-dither-motion
 * [OUTPUT]: AreaChart · LineChart · BarChart · Sparkline · Area · Line · Bar · ActiveDot · Dot · Grid · Legend · ChartTooltip · XAxis · YAxis · ChartLabels
 * [POS]: packages/laper-design/src/charts/cartesian.tsx — decoupled cartesian chart facade with optional labels prop
 * [SOURCE]: facade over vendored Boring-Software-Inc/dither-kit (MIT) — see ./dither-kit/VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

import { Area, type AreaProps, Line, type LineProps } from './dither-kit/area';
import {
  AreaChart as DitherAreaChart,
  type DitherAreaChartProps,
  type DitherLineChartProps,
  LineChart as DitherLineChart,
} from './dither-kit/area-chart';
import { Bar, type BarProps } from './dither-kit/bar';
import { BarChart as DitherBarChart, type DitherBarChartProps } from './dither-kit/bar-chart';
import {
  ActiveDot,
  type ActiveDotProps,
  Dot,
  type DotProps,
  type DotVariant,
} from './dither-kit/dot';
import { Grid, type GridProps } from './dither-kit/grid';
import { Legend, type LegendProps } from './dither-kit/legend';
import { Sparkline, type SparklineProps } from './dither-kit/sparkline';
import {
  type ChartTooltipProps,
  type ChartTooltipRenderArgs,
  type ChartTooltipVariant,
  Tooltip as ChartTooltip,
} from './dither-kit/tooltip';
import { XAxis, type XAxisProps } from './dither-kit/x-axis';
import { YAxis, type YAxisProps } from './dither-kit/y-axis';
import { useDitherMotion } from './use-dither-motion';

export interface ChartLabels {
  /** Accessible SVG aria-label (default: "Data chart") */
  ariaLabel?: string;
}

const DEFAULT_ARIA_LABEL = 'Data chart';

function resolveAriaLabel(ariaLabel?: string, labels?: ChartLabels): string {
  return ariaLabel ?? labels?.ariaLabel ?? DEFAULT_ARIA_LABEL;
}

export interface AreaChartProps extends DitherAreaChartProps {
  labels?: ChartLabels;
}

export interface LineChartProps extends DitherLineChartProps {
  labels?: ChartLabels;
}

export interface BarChartProps extends DitherBarChartProps {
  labels?: ChartLabels;
}

export function AreaChart({
  replayToken,
  animate,
  animationDuration,
  bloom,
  bloomOnHover,
  ariaLabel,
  labels,
  ...props
}: AreaChartProps) {
  const motion = useDitherMotion(replayToken, {
    animate,
    animationDuration,
    bloom,
    bloomOnHover,
  });
  return (
    <DitherAreaChart
      {...motion}
      {...props}
      ariaLabel={resolveAriaLabel(ariaLabel, labels)}
    />
  );
}

export function LineChart({
  replayToken,
  animate,
  animationDuration,
  bloom,
  bloomOnHover,
  ariaLabel,
  labels,
  ...props
}: LineChartProps) {
  const motion = useDitherMotion(replayToken, {
    animate,
    animationDuration,
    bloom,
    bloomOnHover,
  });
  return (
    <DitherLineChart
      {...motion}
      {...props}
      ariaLabel={resolveAriaLabel(ariaLabel, labels)}
    />
  );
}

export function BarChart({
  replayToken,
  animate,
  animationDuration,
  bloom,
  bloomOnHover,
  ariaLabel,
  labels,
  ...props
}: BarChartProps) {
  const motion = useDitherMotion(replayToken, {
    animate,
    animationDuration,
    bloom,
    bloomOnHover,
  });
  return (
    <DitherBarChart
      {...motion}
      {...props}
      ariaLabel={resolveAriaLabel(ariaLabel, labels)}
    />
  );
}

export {
  ActiveDot,
  Area,
  Bar,
  ChartTooltip,
  Dot,
  Grid,
  Legend,
  Line,
  Sparkline,
  XAxis,
  YAxis,
  type ActiveDotProps,
  type AreaProps,
  type BarProps,
  type ChartTooltipProps,
  type ChartTooltipRenderArgs,
  type ChartTooltipVariant,
  type DotProps,
  type DotVariant,
  type GridProps,
  type LegendProps,
  type LineProps,
  type SparklineProps,
  type XAxisProps,
  type YAxisProps,
};
