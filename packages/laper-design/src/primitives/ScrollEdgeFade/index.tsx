/**
 * [INPUT]: React memo, cn from ../../utils, host --edge-tone CSS token (defaults to --panel)
 * [OUTPUT]: ScrollEdgeFade component and ScrollEdgeFadeProps type
 * [POS]: packages/laper-design/src/primitives/ScrollEdgeFade/index.tsx — feathered top/bottom scroll blur gradient overlay
 * [PROTOCOL]: Update this header on change.
 */

import { memo, type CSSProperties } from 'react';
import { cn } from '../../utils';

const BASE =
  'pointer-events-none absolute inset-x-0 z-10 h-5 backdrop-blur-[1.5px] transition-opacity duration-150 [contain:strict]';

const TONE =
  'from-[var(--edge-tone,var(--panel))] via-[color-mix(in_srgb,var(--edge-tone,var(--panel))_72%,transparent)] to-transparent';

const SIDE = {
  top: `top-0 bg-gradient-to-b ${TONE} [mask-image:linear-gradient(to_bottom,#000_45%,transparent)]`,
  bottom: `bottom-0 bg-gradient-to-t ${TONE} [mask-image:linear-gradient(to_top,#000_45%,transparent)]`,
} as const;

export interface ScrollEdgeFadeProps {
  side?: keyof typeof SIDE;
  visible?: boolean;
  /** Internal marker set by AutoScrollEdgeFades to avoid duplicate layering with manual fades */
  auto?: boolean;
  className?: string;
  style?: CSSProperties;
}

export const ScrollEdgeFade = memo(function ScrollEdgeFade({
  side = 'bottom',
  visible = true,
  auto = false,
  className,
  style,
}: ScrollEdgeFadeProps) {
  return (
    <div
      aria-hidden="true"
      data-scroll-edge-fade={side}
      data-auto-scroll-edge-fade={auto ? 'true' : undefined}
      style={style}
      className={cn(
        BASE,
        SIDE[side],
        visible ? 'opacity-100' : 'opacity-0',
        className,
      )}
    />
  );
});

export default ScrollEdgeFade;
