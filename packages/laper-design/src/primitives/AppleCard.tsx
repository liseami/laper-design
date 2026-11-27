/**
 * [INPUT]: React, CSS shadow tokens (--shadow-sm, --shadow-md, --shadow-lg)
 * [OUTPUT]: AppleCard component and AppleCardProps type
 * [POS]: packages/laper-design/src/primitives/AppleCard.tsx — minimal squircle surface card with layered shadow presets
 * [PROTOCOL]: Update this header on change.
 */

import React, { memo, useMemo } from 'react';

const SHADOW_PRESETS: Record<number, string> = {
  1: 'var(--shadow-sm)',
  2: 'var(--shadow-md)',
  3: 'var(--shadow-lg)',
};

const RADIUS_CLASSES: Record<string, string> = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  '3xl': 'rounded-3xl',
  full: 'rounded-full',
};

export type AppleCardRadius =
  | 'none'
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl'
  | '2xl'
  | '3xl'
  | 'full';

export interface AppleCardProps extends React.HTMLAttributes<HTMLDivElement> {
  radius?: AppleCardRadius;
  shadowLevel?: 1 | 2 | 3;
  border?: boolean;
  hover?: boolean;
}

const AppleCard = memo(
  ({
    children,
    className = '',
    style,
    radius = '3xl',
    shadowLevel = 1,
    border = true,
    onClick,
    hover = false,
    ...rest
  }: AppleCardProps) => {
    const mergedStyle = useMemo(() => {
      const base: React.CSSProperties = {
        boxShadow: SHADOW_PRESETS[shadowLevel] || 'none',
      };
      return style ? { ...base, ...style } : base;
    }, [shadowLevel, style]);

    const mergedClassName = useMemo(() => {
      const parts = ['bg-background', RADIUS_CLASSES[radius] || 'rounded-3xl'];
      if (border) parts.push('border border-border/60');
      if (hover) {
        parts.push(
          'transition-[transform,box-shadow] hover:scale-[1.02] active:scale-[0.98]',
        );
      }
      if (onClick) parts.push('cursor-pointer');
      if (className) parts.push(className);
      return parts.join(' ');
    }, [radius, border, hover, onClick, className]);

    return (
      <div
        className={mergedClassName}
        style={mergedStyle}
        onClick={onClick}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

AppleCard.displayName = 'AppleCard';

export { AppleCard };
export default AppleCard;
