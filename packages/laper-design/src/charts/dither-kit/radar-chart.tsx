/**
 * [INPUT]: ./polar-root · ./radar-canvas · ./radar-frame
 * [OUTPUT]: RadarChart · DitherRadarChartProps
 * [POS]: packages/laper-design/src/charts/dither-kit/radar-chart.tsx
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

import { type PolarChartBaseProps, PolarRoot } from './polar-root';
import { RadarCanvas } from './radar-canvas';
import { RadarFrame } from './radar-frame';

export type DitherRadarChartProps = PolarChartBaseProps;

export function RadarChart(props: DitherRadarChartProps) {
  return (
    <PolarRoot
      chartType="radar"
      Canvas={RadarCanvas}
      backDecoration={<RadarFrame />}
      dataKey=""
      {...props}
    />
  );
}
