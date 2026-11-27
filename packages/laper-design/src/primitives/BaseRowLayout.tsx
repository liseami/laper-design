/**
 * [INPUT]: React
 * [OUTPUT]: BaseRowLayout, RowHeader, RowTitle, RowMeta, RowContent, RowFooter and prop types
 * [POS]: packages/laper-design/src/primitives/BaseRowLayout.tsx — selectable list row skeleton with left accent bar
 * [PROTOCOL]: Update this header on change.
 */

import React from 'react';

export interface BaseRowLayoutProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onClick'> {
  selected?: boolean;
  color?: string;
  borderWidth?: number;
  onClick?: (
    event:
      | React.MouseEvent<HTMLDivElement>
      | React.KeyboardEvent<HTMLDivElement>,
  ) => void;
}

const BaseRowLayout = ({
  children,
  selected = false,
  color = 'var(--chart-4)',
  borderWidth = 2,
  onClick,
  onMouseEnter,
  onMouseLeave,
  className = '',
  style,
  ...props
}: BaseRowLayoutProps) => {
  const baseStyles =
    'relative px-4 py-3 cursor-pointer transition-[background-color,border-color] duration-200 border-l-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

  const dynamicStyles: React.CSSProperties = {
    borderLeftColor: selected ? color : 'transparent',
    borderLeftWidth: `${borderWidth}px`,
    backgroundColor: selected ? 'var(--muted)' : 'transparent',
    ...style,
  };

  return (
    <div
      className={`${baseStyles} ${className}`}
      style={dynamicStyles}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (!onClick) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(e);
        }
      }}
      onMouseEnter={(e) => {
        if (!selected) {
          e.currentTarget.style.backgroundColor = 'var(--muted)';
        }
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        if (!selected) {
          e.currentTarget.style.backgroundColor = 'transparent';
        }
        onMouseLeave?.(e);
      }}
      {...props}
    >
      <div className="relative z-10">{children}</div>
    </div>
  );
};

export interface RowSubProps {
  children?: React.ReactNode;
  className?: string;
}

export const RowHeader = ({ children, className = '' }: RowSubProps) => (
  <div className={`flex items-start justify-between mb-1 ${className}`}>
    {children}
  </div>
);

export interface RowTitleProps {
  number?: React.ReactNode;
  title?: React.ReactNode;
  tag?: React.ReactNode;
  className?: string;
}

export const RowTitle = ({
  number,
  title,
  tag,
  className = '',
}: RowTitleProps) => (
  <div className={`flex items-center gap-2 ${className}`}>
    {number && (
      <span className="text-xs font-medium text-muted-foreground">
        {number}
      </span>
    )}
    {title && (
      <h4 className="text-base font-medium text-foreground">{title}</h4>
    )}
    {tag && (
      <span className="text-xs px-2 py-0.5 rounded-full bg-chart-4/10 text-chart-4">
        {tag}
      </span>
    )}
  </div>
);

export const RowMeta = ({ children, className = '' }: RowSubProps) => (
  <div
    className={`flex items-center gap-1 text-xs text-muted-foreground ${className}`}
  >
    {children}
  </div>
);

export const RowContent = ({ children, className = '' }: RowSubProps) => (
  <div className={`text-xs line-clamp-2 text-muted-foreground ${className}`}>
    {children}
  </div>
);

export const RowFooter = ({ children, className = '' }: RowSubProps) => (
  <div className={`mt-2 pt-2 border-t border-border/50 ${className}`}>
    {children}
  </div>
);

export { BaseRowLayout };
export default BaseRowLayout;
