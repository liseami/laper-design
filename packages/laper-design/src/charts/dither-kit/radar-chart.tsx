/**
 * [INPUT]: ./polar-root · ./radar-canvas · ./radar-frame
 * [OUTPUT]: RadarChart · DitherRadarChartProps
 * [POS]: packages/laper-design/src/charts/dither-kit/radar-chart.tsx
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
