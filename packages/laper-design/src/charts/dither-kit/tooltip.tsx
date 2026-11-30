/**
 * [INPUT]: framer-motion (AnimatePresence, motion) · react · ./common-context · ./lib · ./palette · ./scales
 * [OUTPUT]: Tooltip (exported as ChartTooltip from laper-design/charts) · ChartTooltipProps · ChartTooltipRenderArgs
 * [POS]: packages/laper-design/src/charts/dither-kit/tooltip.tsx — floating hover tooltip for all dither charts
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { type ReactNode, useRef } from 'react';
import { type CommonChartTooltipItem, useCommonChart } from './common-context';
import { cn } from './lib';
import { rgb } from './palette';
import type { ChartDataRow } from './scales';

export type ChartTooltipVariant = 'default' | 'frosted-glass';

export interface ChartTooltipRenderArgs {
  index: number;
  heading: string | null;
  items: CommonChartTooltipItem[];
  row: ChartDataRow | null;
}

export interface ChartTooltipProps {
  labelKey?: string;
  labelFormatter?: (heading: string, row: ChartDataRow | null) => ReactNode;
  valueFormatter?: (value: number, name: string) => ReactNode;
  content?: (args: ChartTooltipRenderArgs) => ReactNode;
  variant?: ChartTooltipVariant;
}

const VARIANT: Record<ChartTooltipVariant, string> = {
  default: 'bg-popover',
  'frosted-glass': 'bg-popover/70 backdrop-blur-sm',
};

export function Tooltip({
  labelKey,
  labelFormatter,
  valueFormatter,
  content,
  variant = 'default',
}: ChartTooltipProps) {
  const chart = useCommonChart();
  const show = chart.ready && chart.hoverIndex != null;

  const lastIndex = useRef(0);
  if (chart.hoverIndex != null) lastIndex.current = chart.hoverIndex;
  const index = chart.hoverIndex ?? lastIndex.current;

  const heading = chart.heading(index, labelKey);
  const items = chart.itemsAt(index);
  const row = chart.rowAt(index);
  const renderedContent = content?.({ index, heading, items, row });

  return (
    <AnimatePresence>
      {show && items.length > 0 && (
        <motion.div
          key="dither-tooltip"
          initial={{
            opacity: 0,
            x: '-50%',
            y: '-115%',
            top: chart.tooltipTop,
            left: chart.tooltipLeft,
          }}
          animate={{
            opacity: 1,
            x: '-50%',
            y: '-115%',
            top: chart.tooltipTop,
            left: chart.tooltipLeft,
          }}
          exit={{ opacity: 0 }}
          transition={{
            type: 'spring',
            stiffness: 520,
            damping: 38,
            mass: 0.6,
          }}
          className={cn(
            'pointer-events-none absolute z-10 rounded-md border px-2 py-1 shadow-sm',
            VARIANT[variant],
          )}
        >
          {renderedContent ?? (
            <>
              {heading && (
                <div className="mb-0.5 font-mono text-[10px] text-muted-foreground">
                  {labelFormatter ? labelFormatter(heading, row) : heading}
                </div>
              )}
              <div className="flex flex-col gap-0.5">
                {items.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center gap-1.5 font-mono text-[11px] text-popover-foreground tabular-nums"
                    style={{ opacity: item.dimmed ? 0.4 : 1 }}
                  >
                    <span
                      className="size-2 rounded-[1px]"
                      style={{ backgroundColor: rgb(item.seed.fill) }}
                    />
                    <span className="text-muted-foreground">{item.label}</span>
                    <span className="ml-auto pl-2 text-foreground">
                      {valueFormatter
                        ? valueFormatter(item.value, item.name)
                        : item.value.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

Tooltip.chartLayer = 'dom';
