/**
 * [INPUT]: Design system CSS variables (--primary, --muted-foreground, --background) · react (memo)
 * [OUTPUT]: HeroDotBackground pure-CSS ambient dot & soft primary mist layer + HeroDotBackgroundProps
 * [POS]: packages/laper-design/src/effects/HeroDotBackground.tsx — zero-rAF hero decorative background
 * [PROTOCOL]: Update this header on change.
 */

import { memo } from 'react';

export interface HeroDotBackgroundProps {
  className?: string;
}

export const HeroDotBackground = memo(function HeroDotBackground({
  className = 'absolute inset-0',
}: HeroDotBackgroundProps) {
  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_14%_45%,color-mix(in_srgb,var(--primary)_8%,transparent)_0_12%,transparent_30%),radial-gradient(ellipse_at_46%_18%,color-mix(in_srgb,var(--primary)_7%,transparent)_0_14%,transparent_33%),radial-gradient(ellipse_at_78%_40%,color-mix(in_srgb,var(--primary)_7%,transparent)_0_14%,transparent_32%)]" />
      <div className="absolute inset-0 opacity-55 [background-image:radial-gradient(color-mix(in_srgb,var(--muted-foreground)_20%,transparent)_1px,transparent_1px)] [background-size:7px_7px]" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--background)_0%,transparent_20%,transparent_80%,var(--background)_100%)]" />
    </div>
  );
});

export default HeroDotBackground;
