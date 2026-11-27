/**
 * [INPUT]: React, class-variance-authority, cn from ../utils
 * [OUTPUT]: Badge component, badgeVariants, and BadgeProps type (supports dot mode and numeric count)
 * [POS]: packages/laper-design/src/primitives/badge.tsx — pill badge and notification counter primitive
 * [PROTOCOL]: Update this header on change.
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils';

const badgeVariants = cva(
  'inline-flex items-center justify-center rounded-full font-semibold leading-none transition-colors',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground',
        secondary: 'bg-muted text-foreground border border-border',
        success: 'bg-success text-primary-foreground',
        warning: 'bg-warning text-primary-foreground',
        error: 'bg-error text-primary-foreground',
        info: 'bg-info text-primary-foreground',
        default: 'bg-muted text-foreground',
      },
      size: {
        small: 'px-1.5 text-xs min-w-4 h-4',
        medium: 'px-2 py-0.5 text-sm min-w-5 h-5',
        large: 'px-2.5 py-1 text-sm min-w-6 h-6',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'medium',
    },
  },
);

const dotVariants = cva('inline-block w-2 h-2 rounded-full', {
  variants: {
    variant: {
      primary: 'bg-primary',
      secondary: 'bg-muted',
      success: 'bg-success',
      warning: 'bg-warning',
      error: 'bg-error',
      info: 'bg-info',
      default: 'bg-muted',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
  count?: number;
  maxCount?: number;
  showZero?: boolean;
}

function Badge({
  className,
  variant,
  size,
  dot = false,
  count,
  maxCount = 99,
  showZero = false,
  children,
  ...props
}: BadgeProps) {
  if (dot) {
    return (
      <span
        className={cn(dotVariants({ variant }), className)}
        {...props}
      />
    );
  }

  const displayCount =
    count !== undefined ? (count > maxCount ? `${maxCount}+` : count) : children;

  if (count === 0 && !showZero && !children) {
    return null;
  }

  return (
    <span
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    >
      {displayCount}
    </span>
  );
}

export { Badge, badgeVariants };
