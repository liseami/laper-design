/**
 * [INPUT]: React, cn from ../../utils, co-located ./skeleton.css
 * [OUTPUT]: Skeleton, SkeletonLine, SkeletonText and their prop types
 * [POS]: packages/laper-design/src/primitives/Skeleton/index.tsx — desynchronized shimmer skeleton loading primitives
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { useMemo } from 'react';
import { cn } from '../../utils';
import './skeleton.css';

const DURATION_RANGE = [1.3, 1.7] as const;
const WIDTH_RANGE = [30, 100] as const;

const randomBetween = (min: number, max: number) =>
  Math.random() * (max - min) + min;

function useShimmerRhythm(
  minDuration: number,
  maxDuration: number,
): React.CSSProperties {
  return useMemo(() => {
    const duration = randomBetween(minDuration, maxDuration);
    return {
      '--skeleton-duration': `${duration.toFixed(2)}s`,
      '--skeleton-delay': `${(-Math.random() * duration).toFixed(2)}s`,
    } as React.CSSProperties;
  }, [minDuration, maxDuration]);
}

export interface SkeletonProps {
  className?: string;
  circle?: boolean;
  style?: React.CSSProperties;
}

export const Skeleton = ({
  className = '',
  circle = false,
  style,
}: SkeletonProps) => {
  const rhythm = useShimmerRhythm(DURATION_RANGE[0], DURATION_RANGE[1]);
  return (
    <div
      aria-hidden
      style={{ ...rhythm, ...style }}
      className={cn(
        'bg-accent rounded skeleton-shimmer',
        circle && 'rounded-full',
        className,
      )}
    />
  );
};

export interface SkeletonLineProps {
  minWidth?: number;
  maxWidth?: number;
  minDuration?: number;
  maxDuration?: number;
  blockHeight?: number | string;
  className?: string;
}

export const SkeletonLine = ({
  minWidth = WIDTH_RANGE[0],
  maxWidth = WIDTH_RANGE[1],
  minDuration = DURATION_RANGE[0],
  maxDuration = DURATION_RANGE[1],
  blockHeight,
  className = '',
}: SkeletonLineProps) => {
  const rhythm = useShimmerRhythm(minDuration, maxDuration);
  const width = useMemo(
    () => `${Math.round(randomBetween(minWidth, maxWidth))}%`,
    [minWidth, maxWidth],
  );
  const line = (
    <div
      aria-hidden
      style={{ ...rhythm, width }}
      className={cn('h-2 rounded-xs bg-accent skeleton-shimmer', className)}
    />
  );
  if (blockHeight === undefined) return line;
  return (
    <div
      className="flex items-center"
      style={{
        height:
          typeof blockHeight === 'number' ? `${blockHeight}px` : blockHeight,
      }}
    >
      {line}
    </div>
  );
};

export interface SkeletonTextProps {
  lines?: number;
  className?: string;
  lineClassName?: string;
}

export const SkeletonText = ({
  lines = 3,
  className = '',
  lineClassName = 'h-3',
}: SkeletonTextProps) => (
  <div className={cn('space-y-2', className)}>
    {Array.from({ length: lines }).map((_, i) => (
      <SkeletonLine
        key={i}
        minWidth={i === lines - 1 ? 35 : 70}
        maxWidth={i === lines - 1 ? 65 : 100}
        className={lineClassName}
      />
    ))}
  </div>
);

export default Skeleton;
