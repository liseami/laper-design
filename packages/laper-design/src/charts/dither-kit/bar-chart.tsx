/**
 * [INPUT]: ./bar-canvas · ./cartesian-root
 * [OUTPUT]: BarChart · DitherBarChartProps
 * [POS]: packages/laper-design/src/charts/dither-kit/bar-chart.tsx
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

import { BarCanvas } from './bar-canvas';
import { type CartesianChartBaseProps, CartesianRoot } from './cartesian-root';

export type DitherBarChartProps = CartesianChartBaseProps;

export function BarChart(props: DitherBarChartProps) {
  return <CartesianRoot chartType="bar" Canvas={BarCanvas} {...props} />;
}
