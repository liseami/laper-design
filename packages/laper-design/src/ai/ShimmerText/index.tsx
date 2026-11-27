/**
 * [INPUT]: React memo and co-located ./shimmer.css
 * [OUTPUT]: ShimmerText pure CSS background-clip:text shimmer component and ShimmerTextProps
 * [POS]: packages/laper-design/src/ai/ShimmerText/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import React, { memo } from 'react';
import './shimmer.css';

export interface ShimmerTextProps {
  /** Text content (takes precedence over children) */
  text?: React.ReactNode;
  /** Fallback content when text is omitted */
  children?: React.ReactNode;
  /** Host HTML tag (default: span) */
  as?: 'span' | 'div' | 'p' | 'strong' | 'em';
  className?: string;
  /** Sweep cycle duration in seconds; overrides --shimmer-duration when provided */
  duration?: number;
  /** Base text color (CSS color or token) */
  color?: string;
  /** Shimmer highlight color (CSS color or token) */
  shimmerColor?: string;
}

export const ShimmerText = memo(({
  text,
  children,
  as: Tag = 'span',
  className = '',
  duration,
  color,
  shimmerColor,
}: ShimmerTextProps) => {
  const style: Record<string, string | number> = {
    ...(duration != null ? { '--shimmer-duration': `${duration}s` } : {}),
    ...(color ? { '--shimmer-base-color': color } : {}),
    ...(shimmerColor ? { '--shimmer-highlight-color': shimmerColor } : {}),
  };

  return (
    <Tag
      className={`shimmer-text ${className}`.trim()}
      style={Object.keys(style).length > 0 ? (style as React.CSSProperties) : undefined}
    >
      {text ?? children}
    </Tag>
  );
});

ShimmerText.displayName = 'ShimmerText';

export default ShimmerText;
