/**
 * [INPUT]: ./chart-context · ./palette · ./series-context
 * [OUTPUT]: Dot · ActiveDot · DotProps · ActiveDotProps · DotVariant
 * [POS]: packages/laper-design/src/charts/dither-kit/dot.tsx — foreground SVG point markers
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

'use client';

import { useChart } from './chart-context';
import { type DitherSeed, rgb } from './palette';
import { useSeries } from './series-context';

export type DotVariant = 'border' | 'colored-border' | 'filled';

export interface DotProps {
  variant?: DotVariant;
  r?: number;
}

export interface ActiveDotProps {
  variant?: DotVariant;
  r?: number;
}

function dotPaint(variant: DotVariant, seed: DitherSeed) {
  switch (variant) {
    case 'colored-border':
      return {
        fill: 'var(--card, #0b0b0c)',
        stroke: rgb(seed.line),
        strokeWidth: 1.5,
      };
    case 'filled':
      return { fill: rgb(seed.star), stroke: rgb(seed.line), strokeWidth: 1 };
    default:
      return {
        fill: 'var(--card, #0b0b0c)',
        stroke: rgb(seed.star, 0.8),
        strokeWidth: 1,
      };
  }
}

export function Dot({ variant = 'border', r = 2 }: DotProps) {
  const ctx = useChart();
  const { dataKey, seed } = useSeries('Dot');
  const band = ctx.bands[dataKey];
  if (!ctx.ready || !band) return null;
  const paint = dotPaint(variant, seed);

  return (
    <g
      style={{
        opacity: ctx.entranceDone ? 1 : 0,
        transition: 'opacity 300ms ease',
      }}
    >
      {band.map((b, i) => (
        <circle
          {...paint}
          key={i}
          cx={ctx.xCenter(i) ?? 0}
          cy={ctx.y(b[1])}
          r={r}
        />
      ))}
    </g>
  );
}

export function ActiveDot({ variant = 'colored-border', r = 3 }: ActiveDotProps) {
  const ctx = useChart();
  const { dataKey, seed } = useSeries('ActiveDot');
  const band = ctx.bands[dataKey];
  if (!ctx.ready || !band || ctx.hoverIndex == null || !ctx.entranceDone) return null;
  const b = band[ctx.hoverIndex];
  if (!b) return null;
  const paint = dotPaint(variant, seed);
  const cx = ctx.xCenter(ctx.hoverIndex);
  const cy = ctx.y(b[1]);

  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 3} fill={rgb(seed.line, 1, 0.18)} />
      <circle cx={cx} cy={cy} r={r} {...paint} strokeWidth={2} />
    </g>
  );
}
