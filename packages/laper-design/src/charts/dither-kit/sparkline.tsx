/**
 * [INPUT]: react · ./area · ./area-chart · ./dither-paint · ./palette
 * [OUTPUT]: Sparkline · SparklineProps
 * [POS]: packages/laper-design/src/charts/dither-kit/sparkline.tsx — decorative miniature trend chart
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

'use client';

import { useMemo } from 'react';
import { Area } from './area';
import { AreaChart } from './area-chart';
import type { BloomInput, DitherVariant } from './dither-paint';
import type { DitherColor } from './palette';

export interface SparklineProps {
  data: readonly number[];
  color?: DitherColor | string;
  variant?: DitherVariant;
  markerIndex?: number | null;
  hovered?: boolean;
  bloom?: BloomInput;
  bloomOnHover?: boolean;
  animate?: boolean;
  className?: string;
}

export function Sparkline({
  data,
  color = 'green',
  variant = 'gradient',
  markerIndex = null,
  hovered = false,
  bloom = 'off',
  bloomOnHover = false,
  animate = false,
  className,
}: SparklineProps) {
  const rows = useMemo(() => data.map((v) => ({ v })), [data]);
  const config = useMemo(() => ({ v: { color } }), [color]);

  return (
    <AreaChart
      data={rows}
      config={config}
      interactive={false}
      animate={animate}
      markerIndex={markerIndex}
      hovered={hovered}
      bloom={bloom}
      bloomOnHover={bloomOnHover}
      margins={{ top: 0, right: 0, bottom: 0, left: 0 }}
      className={className}
    >
      <Area dataKey="v" variant={variant} />
    </AreaChart>
  );
}
