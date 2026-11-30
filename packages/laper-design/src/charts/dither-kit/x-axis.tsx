/**
 * [INPUT]: ./chart-context (useChartPart)
 * [OUTPUT]: XAxis SVG categorical axis labels + XAxisProps
 * [POS]: packages/laper-design/src/charts/dither-kit/x-axis.tsx
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

'use client';

import { useChartPart } from './chart-context';

export interface XAxisProps {
  dataKey?: string;
  tickFormatter?: (value: unknown, index: number) => string;
  tickMargin?: number;
  maxTicks?: number;
}

export function XAxis({
  dataKey,
  tickFormatter,
  tickMargin = 8,
  maxTicks = 8,
}: XAxisProps) {
  const ctx = useChartPart('XAxis');
  if (!ctx.ready) return null;

  const step = Math.max(1, Math.ceil(ctx.dataLength / maxTicks));
  const y = ctx.plot.height + tickMargin;

  return (
    <g className="fill-current font-mono text-[10px] text-muted-foreground">
      {ctx.data.map((row, i) => {
        if (i % step !== 0) return null;
        const raw = dataKey ? row[dataKey] : i;
        const label = tickFormatter ? tickFormatter(raw, i) : String(raw ?? '');
        return (
          <text
            key={i}
            x={ctx.xCenter(i) ?? 0}
            y={y}
            textAnchor="middle"
            dominantBaseline="hanging"
            fill="currentColor"
          >
            {label}
          </text>
        );
      })}
    </g>
  );
}
