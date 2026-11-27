/**
 * [INPUT]: ./cartesian · ./polar · ./chart-motion · ./use-dither-motion · ./dither-kit/palette · ./dither-kit/dither-paint · ./dither-kit/scales · ./dither-kit/chart-context
 * [OUTPUT]: Subpath barrel for `laper-design/charts` (uses ChartTooltip to prevent root-barrel collision with primitives Tooltip)
 * [POS]: packages/laper-design/src/charts/index.ts
 * [PROTOCOL]: Update this header on change.
 */

export {
  ActiveDot,
  Area,
  AreaChart,
  Bar,
  BarChart,
  ChartTooltip,
  Dot,
  Grid,
  Legend,
  Line,
  LineChart,
  Sparkline,
  XAxis,
  YAxis,
  type ActiveDotProps,
  type AreaChartProps,
  type AreaProps,
  type BarChartProps,
  type BarProps,
  type ChartLabels,
  type ChartTooltipProps,
  type ChartTooltipRenderArgs,
  type ChartTooltipVariant,
  type DotProps,
  type DotVariant,
  type GridProps,
  type LegendProps,
  type LineChartProps,
  type LineProps,
  type SparklineProps,
  type XAxisProps,
  type YAxisProps,
} from './cartesian';

export {
  Pie,
  PieChart,
  Radar,
  RadarChart,
  RadarFrame,
  type PieChartProps,
  type PieProps,
  type RadarChartProps,
  type RadarProps,
} from './polar';

export { CHART_MOTION } from './chart-motion';
export {
  useDitherMotion,
  type DitherMotionOverrides,
  type DitherMotionResult,
} from './use-dither-motion';

export {
  COLOR_NAMES,
  PALETTE,
  clearPaletteCache,
  isDitherColor,
  rgb,
  seedOfColor,
  type DitherColor,
  type DitherSeed,
  type RgbChannels,
} from './dither-kit/palette';

export type {
  BloomConfig,
  BloomInput,
  BloomPreset,
  DitherVariant,
} from './dither-kit/dither-paint';

export type { ChartDataRow, SeriesBand, StackType } from './dither-kit/scales';
export type {
  CartesianChartType,
  ChartConfig,
  ChartMargins,
  ChartSeriesConfig,
} from './dither-kit/chart-context';
export type { CommonChartTooltipItem } from './dither-kit/common-context';
