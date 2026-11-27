/**
 * [INPUT]: React memo/useMemo, cn from ../../utils, deterministic layout generators from ./receiptCore
 * [OUTPUT]: ReceiptBarcode (flat / inked / meter SVG barcode), ReceiptFlourish (signature flourish SVG), and prop types
 * [POS]: packages/laper-design/src/signature/Receipt/ReceiptBarcode.tsx
 * [PROTOCOL]: Update this header on change.
 */

import { memo, useMemo } from 'react';
import { cn } from '../../utils';
import {
  BARCODE_BARS,
  INK_BLEED,
  INK_BLEED_ALPHA,
  generateBarcodeBars,
  generateFlourishPath,
} from './receiptCore';

export type ReceiptBarcodeVariant = 'flat' | 'inked' | 'meter';

export interface ReceiptBarcodeProps {
  seed: string | number;
  variant?: ReceiptBarcodeVariant;
  height?: number;
  bars?: number;
  ratio?: number;
  tone?: 'default' | 'ink';
  className?: string;
}

export const ReceiptBarcode = memo(function ReceiptBarcode({
  seed,
  variant = 'flat',
  height = 28,
  bars: barCount = BARCODE_BARS,
  ratio = 1,
  tone = 'default',
  className,
}: ReceiptBarcodeProps) {
  const layout = useMemo(() => generateBarcodeBars(seed, barCount), [seed, barCount]);
  const clampedRatio = Math.max(0, Math.min(1, ratio));
  const colorClass = tone === 'ink' ? 'text-primary' : 'text-foreground';
  const viewWidth = layout.totalSpan;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${viewWidth} ${height}`}
      preserveAspectRatio="none"
      style={{ height }}
      className={cn('block w-full select-none', colorClass, className)}
    >
      {layout.bars.map((bar) => {
        if (variant === 'meter') {
          const frac = (bar.index + 0.5) / barCount;
          const active = clampedRatio > 0 && frac <= clampedRatio;
          const barH = active ? height : height * 0.72;
          const y = height - barH;
          return (
            <rect
              key={bar.index}
              x={bar.x}
              y={y}
              width={bar.w}
              height={barH}
              fill="currentColor"
              fillOpacity={active ? 1 : 0.18}
              shapeRendering="crispEdges"
            />
          );
        }

        if (variant === 'inked') {
          const top = bar.ragTop;
          const h = Math.max(1, height - top - bar.ragBottom);
          const bleed = INK_BLEED;
          return (
            <g key={bar.index}>
              <rect
                x={bar.x - bleed}
                y={top}
                width={bar.w + bleed * 2}
                height={h}
                fill="currentColor"
                fillOpacity={bar.inkAlpha * INK_BLEED_ALPHA}
              />
              <rect
                x={bar.x}
                y={top}
                width={bar.w}
                height={h}
                fill="currentColor"
                fillOpacity={bar.inkAlpha}
              />
            </g>
          );
        }

        return (
          <rect
            key={bar.index}
            x={bar.x}
            y={0}
            width={bar.w}
            height={height}
            fill="currentColor"
            shapeRendering="crispEdges"
          />
        );
      })}
    </svg>
  );
});

export interface ReceiptFlourishProps {
  seed: string | number;
  className?: string;
}

export const ReceiptFlourish = memo(function ReceiptFlourish({ seed, className }: ReceiptFlourishProps) {
  const path = useMemo(() => generateFlourishPath(seed), [seed]);
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 100 48"
      fill="none"
      className={cn('pointer-events-none block h-full w-full text-primary/85', className)}
    >
      <path
        d={path}
        stroke="currentColor"
        strokeWidth={1.35}
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="rotate(-7 50 24)"
      />
    </svg>
  );
});
