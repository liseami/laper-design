/**
 * [INPUT]: react · --background semantic CSS token
 * [OUTPUT]: LiquidGlass frosted translucent container + LiquidGlassProps
 * [POS]: packages/laper-design/src/effects/LiquidGlass/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type { CSSProperties, ReactNode } from 'react';

export interface LiquidGlassProps {
  children?: ReactNode;
  blurAmount?: number;
  opacity?: number;
  className?: string;
  style?: CSSProperties;
}

export const LiquidGlass = ({
  children,
  blurAmount = 12,
  opacity = 0.3,
  className = '',
  style = {},
}: LiquidGlassProps) => {
  const percent = Math.max(0, Math.min(100, Math.round(opacity * 100)));

  return (
    <div
      className={className}
      style={{
        backgroundColor: `color-mix(in srgb, var(--background) ${percent}%, transparent)`,
        ...style,
        backdropFilter: `blur(${blurAmount}px)`,
        WebkitBackdropFilter: `blur(${blurAmount}px)`,
      }}
    >
      {children}
    </div>
  );
};

export default LiquidGlass;
