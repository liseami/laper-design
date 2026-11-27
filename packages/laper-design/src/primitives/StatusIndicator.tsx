/**
 * [INPUT]: React
 * [OUTPUT]: StatusIndicator, StatusGroup, and prop/status types
 * [POS]: packages/laper-design/src/primitives/StatusIndicator.tsx — semantic dot indicator with optional pulse animation and label
 * [PROTOCOL]: Update this header on change.
 */

import React from 'react';

export type StatusType =
  | 'default'
  | 'active'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';
export type StatusSize = 'xs' | 'sm' | 'md' | 'lg';

export interface StatusIndicatorProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  status?: StatusType;
  size?: StatusSize;
  animated?: boolean;
  label?: React.ReactNode;
  position?: 'left' | 'right';
  className?: string;
}

export interface StatusItem {
  id?: string | number;
  status?: StatusType;
  label?: React.ReactNode;
}

export interface StatusGroupProps
  extends React.HTMLAttributes<HTMLDivElement> {
  items?: StatusItem[];
  size?: StatusSize;
  animated?: boolean;
  className?: string;
}

const SIZE_STYLES: Record<StatusSize, string> = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
};

const STATUS_COLORS: Record<StatusType, string> = {
  default: 'bg-muted-foreground',
  active: 'bg-chart-4',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-destructive',
  info: 'bg-info',
};

const StatusIndicator = ({
  status = 'default',
  size = 'sm',
  animated = false,
  label,
  position = 'left',
  className = '',
  ...props
}: StatusIndicatorProps) => {
  const dotElement = (
    <span className="relative inline-flex">
      <span
        className={`${SIZE_STYLES[size]} ${STATUS_COLORS[status]} rounded-full inline-block ${
          animated ? 'animate-pulse' : ''
        }`}
      />
      {animated && (
        <span
          className={`absolute inline-flex h-full w-full rounded-full ${STATUS_COLORS[status]} opacity-75 animate-ping`}
        />
      )}
    </span>
  );

  if (!label) {
    return dotElement;
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 ${className}`}
      {...props}
    >
      {position === 'left' && dotElement}
      <span className="text-sm text-foreground">{label}</span>
      {position === 'right' && dotElement}
    </div>
  );
};

export const StatusGroup = ({
  items = [],
  size = 'sm',
  animated = false,
  className = '',
  ...props
}: StatusGroupProps) => (
  <div className={`flex items-center gap-2 ${className}`} {...props}>
    {items.map((item, index) => (
      <StatusIndicator
        key={item.id ?? index}
        status={item.status}
        label={item.label}
        size={size}
        animated={animated}
      />
    ))}
  </div>
);

export { StatusIndicator };
export default StatusIndicator;
