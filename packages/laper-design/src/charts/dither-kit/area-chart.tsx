/**
 * [INPUT]: ./cartesian-canvas · ./cartesian-root
 * [OUTPUT]: AreaChart · LineChart · DitherAreaChartProps · DitherLineChartProps
 * [POS]: packages/laper-design/src/charts/dither-kit/area-chart.tsx
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

import { CartesianCanvas } from './cartesian-canvas';
import { type CartesianChartBaseProps, CartesianRoot } from './cartesian-root';

export type DitherAreaChartProps = CartesianChartBaseProps;
export type DitherLineChartProps = CartesianChartBaseProps;

export function AreaChart(props: DitherAreaChartProps) {
  return <CartesianRoot chartType="area" Canvas={CartesianCanvas} {...props} />;
}

export function LineChart(props: DitherLineChartProps) {
  return <CartesianRoot chartType="line" Canvas={CartesianCanvas} {...props} />;
}
