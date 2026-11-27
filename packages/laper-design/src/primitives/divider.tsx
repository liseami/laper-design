/**
 * [INPUT]: React, Separator from ./separator, cn from ../utils
 * [OUTPUT]: Divider component, DividerProps type, and Separator re-export
 * [POS]: packages/laper-design/src/primitives/divider.tsx — enhanced divider supporting labels, dashed/dotted styles, and spacing
 * [PROTOCOL]: Update this header on change.
 */

'use client';

import * as React from 'react';
import { Separator } from './separator';
import { cn } from '../utils';

export type DividerOrientation = 'horizontal' | 'vertical';
export type DividerVariant = 'solid' | 'dashed' | 'dotted';
export type DividerSpacing = 'sm' | 'md' | 'lg';
export type DividerLabelPosition = 'left' | 'center' | 'right';

export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: DividerOrientation;
  label?: React.ReactNode;
  labelPosition?: DividerLabelPosition;
  variant?: DividerVariant;
  thickness?: number;
  color?: string;
  spacing?: DividerSpacing;
}

const SPACING_MAP: Record<DividerSpacing, Record<DividerOrientation, string>> = {
  sm: { horizontal: 'my-2', vertical: 'mx-2' },
  md: { horizontal: 'my-4', vertical: 'mx-4' },
  lg: { horizontal: 'my-6', vertical: 'mx-6' },
};

const Divider = ({
  orientation = 'horizontal',
  label,
  labelPosition = 'center',
  variant = 'solid',
  thickness = 1,
  color,
  spacing = 'md',
  className,
  style,
  ...props
}: DividerProps) => {
  const spacingClass = SPACING_MAP[spacing][orientation];

  const borderStyle: React.CSSProperties = {
    borderStyle: variant,
    ...(color ? { borderColor: color } : {}),
    ...(thickness !== 1 && orientation === 'horizontal'
      ? { borderTopWidth: thickness }
      : {}),
    ...(thickness !== 1 && orientation === 'vertical'
      ? { borderLeftWidth: thickness }
      : {}),
  };

  if (orientation === 'vertical') {
    return (
      <Separator
        orientation="vertical"
        className={cn(spacingClass, className)}
        style={{ ...borderStyle, ...style }}
        {...props}
      />
    );
  }

  if (!label) {
    return (
      <Separator
        orientation="horizontal"
        className={cn(spacingClass, className)}
        style={{ ...borderStyle, ...style }}
        {...props}
      />
    );
  }

  const lineStyle: React.CSSProperties = {
    borderTopWidth: thickness,
    borderTopStyle: variant,
    borderTopColor: color || 'var(--border)',
  };

  return (
    <div
      className={cn('flex items-center', spacingClass, className)}
      style={style}
      {...props}
    >
      {labelPosition !== 'left' && <div className="flex-1" style={lineStyle} />}
      <span className="px-3 text-sm text-muted-foreground">{label}</span>
      {labelPosition !== 'right' && <div className="flex-1" style={lineStyle} />}
    </div>
  );
};

Divider.displayName = 'Divider';

export { Divider, Separator };
export default Divider;
