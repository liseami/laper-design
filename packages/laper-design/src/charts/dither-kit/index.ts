/**
 * [INPUT]: All dither-kit chart roots, series declarations, and shared chrome
 * [OUTPUT]: Internal vendor barrel for dither-kit
 * [POS]: packages/laper-design/src/charts/dither-kit/index.ts
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

export { Area, Line, type AreaProps, type LineProps } from './area';
export {
  AreaChart,
  LineChart,
  type DitherAreaChartProps,
  type DitherLineChartProps,
} from './area-chart';
export { Bar, type BarProps } from './bar';
export { BarChart, type DitherBarChartProps } from './bar-chart';
export {
  ActiveDot,
  Dot,
  type ActiveDotProps,
  type DotProps,
  type DotVariant,
} from './dot';
export { Grid, type GridProps } from './grid';
export { Legend, type LegendProps } from './legend';
export { Pie, type PieProps } from './pie';
export { PieChart, type DitherPieChartProps } from './pie-chart';
export { Radar, type RadarProps } from './radar';
export { RadarChart, type DitherRadarChartProps } from './radar-chart';
export { RadarFrame } from './radar-frame';
export { Sparkline, type SparklineProps } from './sparkline';
export {
  Tooltip,
  type ChartTooltipProps,
  type ChartTooltipRenderArgs,
  type ChartTooltipVariant,
} from './tooltip';
export { XAxis, type XAxisProps } from './x-axis';
export { YAxis, type YAxisProps } from './y-axis';
