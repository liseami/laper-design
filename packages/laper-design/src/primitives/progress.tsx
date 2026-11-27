/**
 * [INPUT]: React, @radix-ui/react-progress, class-variance-authority, cn from ../utils
 * [OUTPUT]: Progress, CircularProgress, ProgressProps, CircularProgressProps
 * [POS]: packages/laper-design/src/primitives/progress.tsx — linear and circular progress indicators
 * [PROTOCOL]: Update this header on change.
 */

import * as React from 'react';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils';

const CIRCLE_DEFAULT_SIZE = 44;
const CIRCLE_DEFAULT_STROKE = 6;

const VARIANT_COLORS: Record<string, string> = {
  default: 'var(--primary)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  error: 'var(--error)',
  info: 'var(--info)',
};

const progressVariants = cva(
  'relative w-full overflow-hidden rounded-full bg-muted',
  {
    variants: {
      size: {
        small: 'h-1',
        medium: 'h-1.5',
        large: 'h-2',
      },
    },
    defaultVariants: {
      size: 'medium',
    },
  },
);

const indicatorVariants = cva(
  'h-full transition-[width] duration-300 ease-in-out rounded-full',
  {
    variants: {
      variant: {
        default: 'bg-primary',
        success: 'bg-success',
        warning: 'bg-warning',
        error: 'bg-error',
        info: 'bg-info',
        neutral: 'bg-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface ProgressProps
  extends Omit<
      React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>,
      'value'
    >,
    VariantProps<typeof progressVariants>,
    VariantProps<typeof indicatorVariants> {
  value?: number;
  max?: number;
  showPercentage?: boolean;
}

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  ProgressProps
>(
  (
    {
      className,
      value = 0,
      max = 100,
      variant,
      size,
      showPercentage = false,
      ...props
    },
    ref,
  ) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

    return (
      <div className="flex items-center w-full gap-2">
        <ProgressPrimitive.Root
          ref={ref}
          className={cn(progressVariants({ size }), className)}
          value={percentage}
          {...props}
        >
          <ProgressPrimitive.Indicator
            className={cn(indicatorVariants({ variant }))}
            style={{ width: `${percentage}%` }}
          />
        </ProgressPrimitive.Root>
        {showPercentage && (
          <span className="text-xs text-muted-foreground font-medium">
            {Math.round(percentage)}%
          </span>
        )}
      </div>
    );
  },
);
Progress.displayName = ProgressPrimitive.Root.displayName;

export interface CircularProgressProps {
  value?: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  showPercentage?: boolean;
  className?: string;
}

const CircularProgress = ({
  value = 0,
  max = 100,
  size = CIRCLE_DEFAULT_SIZE,
  strokeWidth = CIRCLE_DEFAULT_STROKE,
  variant = 'default',
  showPercentage = false,
  className = '',
}: CircularProgressProps) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  const strokeColor = VARIANT_COLORS[variant] || VARIANT_COLORS.default;

  return (
    <div
      className={cn('relative', className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        style={{ transform: 'rotate(-90deg)' }}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-muted opacity-20"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray="3 2"
          strokeDashoffset={strokeDashoffset}
          pathLength={100}
          className="transition-[stroke-dashoffset] duration-300 ease-in-out"
        />
      </svg>
      {showPercentage && (
        <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-foreground">
          {Math.round(percentage)}%
        </div>
      )}
    </div>
  );
};

export { Progress, CircularProgress };
export default Progress;
