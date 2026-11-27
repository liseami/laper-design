/**
 * [INPUT]: React memo and co-located ./WoolRope.css
 * [OUTPUT]: WoolRope four-strand SVG rope primitive, WoolEyelet recessed anchor, WoolPoint, WoolRopeProps, WoolEyeletProps, SHADOW_OFFSET, HI_OFFSET
 * [POS]: packages/laper-design/src/signature/WoolRope/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import { memo } from 'react';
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
  className?: string;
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

export const WoolEyelet = memo(function WoolEyelet({ className = '' }: WoolEyeletProps) {
  return <span aria-hidden className={`wool-eyelet ${className}`.trim()} />;
});

export default WoolRope;
