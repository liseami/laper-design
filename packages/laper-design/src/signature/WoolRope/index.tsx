/**
 * [INPUT]: React memo/CSSProperties, cn from ../../utils, and co-located ./WoolRope.css
 * [OUTPUT]: WoolRope four-strand SVG rope primitive, WoolEyelet recessed anchor (inline-relative by default or centered-absolute via x/y), WoolPoint, WoolRopeProps, WoolEyeletProps, SHADOW_OFFSET, HI_OFFSET
 * [POS]: packages/laper-design/src/signature/WoolRope/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import { type CSSProperties, memo } from 'react';
import { cn } from '../../utils';
import './WoolRope.css';

export interface WoolPoint {
  x: number | string;
  y: number | string;
}

export interface WoolRopeProps {
  a: WoolPoint;
  b: WoolPoint;
  vertical?: boolean;
  className?: string;
}

export interface WoolEyeletProps {
  /** Optional X coordinate (px number or CSS length/percentage); enables centered absolute positioning */
  x?: number | string;
  /** Optional Y coordinate (px number or CSS length/percentage); enables centered absolute positioning */
  y?: number | string;
  className?: string;
  style?: CSSProperties;
}

export const SHADOW_OFFSET = 1.6;
export const HI_OFFSET = -1.3;

function shiftCoord(value: number | string, delta: number): number | string {
  return typeof value === 'number' ? value + delta : value;
}

function shifted(p: WoolPoint, d: number, vertical: boolean): WoolPoint {
  return vertical
    ? { x: shiftCoord(p.x, d), y: p.y }
    : { x: p.x, y: shiftCoord(p.y, d) };
}

export const WoolRope = memo(function WoolRope({ a, b, vertical = false, className = '' }: WoolRopeProps) {
  const sa = shifted(a, SHADOW_OFFSET, vertical);
  const sb = shifted(b, SHADOW_OFFSET, vertical);
  const ha = shifted(a, HI_OFFSET, vertical);
  const hb = shifted(b, HI_OFFSET, vertical);
  return (
    <g className={`wool-rope ${className}`.trim()}>
      <line className="rope-shadow" x1={sa.x} y1={sa.y} x2={sb.x} y2={sb.y} />
      <line className="rope-core" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
      <line className="rope-twist" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
      <line className="rope-hi" x1={ha.x} y1={ha.y} x2={hb.x} y2={hb.y} />
    </g>
  );
});

function toCssCoord(value: number | string): string {
  return typeof value === 'number' ? `${value}px` : value;
}

export const WoolEyelet = memo(function WoolEyelet({ x, y, className, style }: WoolEyeletProps) {
  const isPositioned = x !== undefined || y !== undefined;
  const resolvedStyle: CSSProperties | undefined = isPositioned
    ? {
        position: 'absolute',
        ...(x !== undefined ? { left: toCssCoord(x) } : {}),
        ...(y !== undefined ? { top: toCssCoord(y) } : {}),
        transform: 'translate(-50%, -50%)',
        ...style,
      }
    : style;

  return (
    <span
      aria-hidden
      className={cn('wool-eyelet', !isPositioned && 'relative', className)}
      style={resolvedStyle}
    />
  );
});

export default WoolRope;
