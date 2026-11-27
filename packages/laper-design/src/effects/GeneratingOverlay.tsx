/**
 * [INPUT]: ./GeneratingOverlay.css · ../utils (cn) · react (memo, CSSProperties)
 * [OUTPUT]: GeneratingOverlay component + GeneratingOverlayProps + GENERATING_FALLBACK_COLOR
 * [POS]: packages/laper-design/src/effects/GeneratingOverlay.tsx — pure-CSS four-layer AI generation placeholder
 * [PROTOCOL]: Update this header on change.
 */

import { memo, type CSSProperties } from 'react';
import { cn } from '../utils';
import './GeneratingOverlay.css';

/** Default muted sage-green tint when no valid hex color is provided */
export const GENERATING_FALLBACK_COLOR = '#526c4b';

function resolveColor(color?: string): string {
  if (typeof color !== 'string') return GENERATING_FALLBACK_COLOR;
  const v = color.trim();
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) ? v : GENERATING_FALLBACK_COLOR;
}

export interface GeneratingOverlayProps {
  color?: string;
  className?: string;
}

function GeneratingOverlayInner({ color, className }: GeneratingOverlayProps) {
  return (
    <div
      className={cn('gen-overlay z-10 pointer-events-none', className)}
      style={{ '--gen-color': resolveColor(color) } as CSSProperties}
      aria-hidden
    >
      <div className="gen-overlay__mist" />
      <div className="gen-overlay__dots" />
      <div className="gen-overlay__flash" />
    </div>
  );
}

export const GeneratingOverlay = memo(GeneratingOverlayInner);
GeneratingOverlay.displayName = 'GeneratingOverlay';

export default GeneratingOverlay;
