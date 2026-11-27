/**
 * [INPUT]: ./bar-canvas · ./cartesian-root
 * [OUTPUT]: BarChart · DitherBarChartProps
 * [POS]: packages/laper-design/src/charts/dither-kit/bar-chart.tsx
 * [PROTOCOL]: Update this header on change.
 */

import { BarCanvas } from './bar-canvas';
import { type CartesianChartBaseProps, CartesianRoot } from './cartesian-root';

export type DitherBarChartProps = CartesianChartBaseProps;

export function BarChart(props: DitherBarChartProps) {
  return <CartesianRoot chartType="bar" Canvas={BarCanvas} {...props} />;
}
