/**
 * [INPUT]: ./pie-canvas · ./polar-root
 * [OUTPUT]: PieChart · DitherPieChartProps
 * [POS]: packages/laper-design/src/charts/dither-kit/pie-chart.tsx
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

'use client';

import { PieCanvas } from './pie-canvas';
import { type PolarChartBaseProps, PolarRoot } from './polar-root';

export interface DitherPieChartProps extends PolarChartBaseProps {
  dataKey: string;
}

export function PieChart(props: DitherPieChartProps) {
  return <PolarRoot chartType="pie" Canvas={PieCanvas} {...props} />;
}
