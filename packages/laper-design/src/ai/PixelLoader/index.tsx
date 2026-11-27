/**
 * [INPUT]: React, ShimmerText from ../ShimmerText, cn from ../../utils, ./useElapsed, ./PixelLoader.css
 * [OUTPUT]: PixelLoader long-task indicator, PixelLoaderVariant, PixelLoaderSize, PixelLoaderProps
 * [POS]: packages/laper-design/src/ai/PixelLoader/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { ShimmerText } from '../ShimmerText';
import { cn } from '../../utils';
import { formatElapsed, useElapsed } from './useElapsed';
import './PixelLoader.css';

export type PixelLoaderVariant = 'drive' | 'dots' | 'orbit' | 'equalizer';
export type PixelLoaderSize = 'sm' | 'md' | 'lg';

const GRID_CELLS = Array.from({ length: 9 }, (_, index) => index);
const EQUALIZER_BARS = [0, 1, 2];

export interface PixelLoaderProps {
  variant?: PixelLoaderVariant;
  size?: PixelLoaderSize;
  /** Optional status label rendered with ShimmerText */
  label?: React.ReactNode;
  /** Show live elapsed duration since mount */
  elapsed?: boolean;
  /** Custom elapsed time formatter */
  formatTime?: (seconds: number) => string;
  /** Accessible status name when label is omitted */
  ariaLabel?: string;
  className?: string;
}

export const PixelLoader = ({
  variant = 'drive',
  size = 'md',
  label,
  elapsed = false,
  formatTime = formatElapsed,
  ariaLabel,
  className,
}: PixelLoaderProps) => {
  const seconds = useElapsed(elapsed);
  const isEqualizer = variant === 'equalizer';

  return (
    <span
      role="status"
      aria-label={ariaLabel}
      className={cn('inline-flex w-fit items-center gap-2.5 text-foreground', className)}
    >
      <span aria-hidden className="pixel-loader" data-variant={variant} data-size={size}>
        {(isEqualizer ? EQUALIZER_BARS : GRID_CELLS).map((index) => (
          <span key={index} className={isEqualizer ? 'pixel-loader-bar' : 'pixel-loader-cell'} />
        ))}
      </span>
      {label != null && <ShimmerText text={label} className="text-base font-medium" />}
      {elapsed && <span className="font-mono text-sm tabular-nums text-rail-glyph">{formatTime(seconds)}</span>}
    </span>
  );
};

export default PixelLoader;
