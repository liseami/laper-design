/**
 * [INPUT]: ./chart-context (useChartPart)
 * [OUTPUT]: YAxis SVG numeric axis labels + YAxisProps
 * [POS]: packages/laper-design/src/charts/dither-kit/y-axis.tsx
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

import { useChartPart } from './chart-context';

export interface YAxisProps {
  tickFormatter?: (value: number) => string;
  tickCount?: number;
  tickMargin?: number;
}

export function YAxis({
  tickFormatter,
  tickCount = 4,
  tickMargin = 8,
}: YAxisProps) {
  const ctx = useChartPart('YAxis');
  if (!ctx.ready) return null;

  return (
    <g className="fill-current font-mono text-[10px] text-muted-foreground">
      {ctx.y.ticks(tickCount).map((t) => (
        <text
          key={t}
          x={-tickMargin}
          y={ctx.y(t)}
          textAnchor="end"
          dominantBaseline="central"
          fill="currentColor"
        >
          {tickFormatter ? tickFormatter(t) : t}
        </text>
      ))}
    </g>
  );
}
