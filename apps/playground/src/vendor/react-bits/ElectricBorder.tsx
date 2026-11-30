/**
 * [INPUT]: React hooks, isAppVisible / subscribeAppVisibility / RENDER_CAPS from laper-design/utils
 * [OUTPUT]: ElectricBorder animated SVG turbulence & glow selection frame (with CSS fallback on WebKit) and ElectricBorderProps
 * [POS]: apps/playground/src/vendor/react-bits/ElectricBorder.tsx — playground-only demo, excluded from the laper-design npm package
 * [SOURCE]: adapted from React Bits "Electric Border" by David Haz — https://reactbits.dev/animations/electric-border
 *           License: MIT + Commons Clause (see ./NOTICE.md). Never re-export from laper-design.
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { useCallback, useEffect, useId, useLayoutEffect, useRef } from 'react';
import { isAppVisible, RENDER_CAPS, subscribeAppVisibility } from 'laper-design/utils';

function hexToRgba(hex: string | undefined, alpha = 1): string {
  if (!hex) return `rgba(0,0,0,${alpha})`;
  let h = hex.replace('#', '');
  if (!/^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(h)) {
    return `color-mix(in srgb, ${hex} ${Math.round(alpha * 100)}%, transparent)`;
  }
  if (h.length === 3) {
    h = h
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const int = parseInt(h, 16);
  const r = (int >> 16) & 255;
  const g = (int >> 8) & 255;
  const b = int & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export interface ElectricBorderProps extends React.HTMLAttributes<HTMLDivElement> {
  color?: string;
  speed?: number;
  chaos?: number;
  thickness?: number;
  style?: React.CSSProperties;
  isActive?: boolean;
}

export const ElectricBorder = ({
  children,
  color = 'var(--ring)',
  speed = 1,
  chaos = 0.5,
  thickness = 3,
  className = '',
  style = {},
  isActive = true,
  ...rest
}: ElectricBorderProps) => {
  const rawId = useId().replace(/[:]/g, '');
  const filterId = `turbulent-displace-${rawId}`;
  const svgRef = useRef<SVGSVGElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const strokeRef = useRef<HTMLDivElement>(null);

  const updateAnim = useCallback(() => {
    if (!RENDER_CAPS.allowSvgTurbulenceBorder) return;
    const svg = svgRef.current;
    const host = rootRef.current;
    if (!svg || !host || !isActive) return;

    if (strokeRef.current) {
      strokeRef.current.style.filter = `url(#${filterId})`;
    }

    const width = Math.max(1, Math.round(host.clientWidth || host.getBoundingClientRect().width || 0));
    const height = Math.max(1, Math.round(host.clientHeight || host.getBoundingClientRect().height || 0));

    const dyAnims = Array.from(svg.querySelectorAll<SVGAnimationElement>('feOffset > animate[attributeName="dy"]'));
    if (dyAnims.length >= 2) {
      dyAnims[0]!.setAttribute('values', `${height}; 0`);
      dyAnims[1]!.setAttribute('values', `0; -${height}`);
    }

    const dxAnims = Array.from(svg.querySelectorAll<SVGAnimationElement>('feOffset > animate[attributeName="dx"]'));
    if (dxAnims.length >= 2) {
      dxAnims[0]!.setAttribute('values', `${width}; 0`);
      dxAnims[1]!.setAttribute('values', `0; -${width}`);
    }

    const baseDur = 6;
    const dur = Math.max(0.001, baseDur / (speed || 1));
    [...dyAnims, ...dxAnims].forEach((a) => a.setAttribute('dur', `${dur}s`));

    const disp = svg.querySelector('feDisplacementMap');
    if (disp) disp.setAttribute('scale', String(20 * (chaos || 1)));

    const escapedId = typeof CSS !== 'undefined' && typeof CSS.escape === 'function' ? CSS.escape(filterId) : filterId;
    const filterEl = svg.querySelector(`#${escapedId}`);
    if (filterEl) {
      filterEl.setAttribute('x', '-200%');
      filterEl.setAttribute('y', '-200%');
      filterEl.setAttribute('width', '500%');
      filterEl.setAttribute('height', '500%');
    }

    requestAnimationFrame(() => {
      [...dyAnims, ...dxAnims].forEach((a) => {
        if (typeof a.beginElement === 'function') {
          try {
            a.beginElement();
          } catch {
            // Ignore SMIL beginElement errors on detached nodes
          }
        }
      });
    });
  }, [chaos, filterId, isActive, speed]);

  useEffect(() => {
    if (!RENDER_CAPS.allowSvgTurbulenceBorder) return;
    updateAnim();
  }, [updateAnim]);

  useLayoutEffect(() => {
    if (!RENDER_CAPS.allowSvgTurbulenceBorder || !rootRef.current || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => updateAnim());
    ro.observe(rootRef.current);
    updateAnim();
    return () => ro.disconnect();
  }, [updateAnim]);

  useEffect(() => {
    if (!RENDER_CAPS.allowSvgTurbulenceBorder) return undefined;
    const svg = svgRef.current;
    const host = rootRef.current;
    if (!isActive || !svg || !host) return undefined;

    let inView = true;
    const apply = () => {
      if (typeof svg.pauseAnimations !== 'function') return;
      if (inView && isAppVisible()) svg.unpauseAnimations();
      else svg.pauseAnimations();
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        inView = entry.isIntersecting;
        apply();
      });
      io.observe(host);
    }
    const unsubscribe = subscribeAppVisibility(apply);
    apply();

    return () => {
      io?.disconnect();
      unsubscribe();
    };
  }, [isActive]);

  const inheritRadius: React.CSSProperties = {
    borderRadius: style?.borderRadius ?? '12px',
  };

  if (!isActive) {
    return (
      <div className={className} style={style} {...rest}>
        {children}
      </div>
    );
  }

  if (!RENDER_CAPS.allowSvgTurbulenceBorder) {
    return (
      <div ref={rootRef} className={className} style={{ ...style, position: 'relative' }} {...rest}>
        <div className="absolute inset-0 pointer-events-none" style={{ ...inheritRadius, zIndex: 10 }}>
          <div
            className="absolute inset-0 box-border"
            style={{
              ...inheritRadius,
              borderWidth: Math.max(1.5, thickness - 0.5),
              borderStyle: 'solid',
              borderColor: color,
              boxShadow: `0 0 0 1px ${hexToRgba(color, 0.32)}, inset 0 0 0 1px ${hexToRgba(color, 0.22)}`,
            }}
          />
          <div
            className="absolute inset-0 box-border animate-pulse"
            style={{
              ...inheritRadius,
              boxShadow: `0 0 12px 2px ${hexToRgba(color, 0.36)}, 0 0 24px 4px ${hexToRgba(color, 0.16)}`,
            }}
          />
        </div>
        {children}
      </div>
    );
  }

  const strokeStyle: React.CSSProperties = {
    ...inheritRadius,
    borderWidth: thickness,
    borderStyle: 'solid',
    borderColor: color,
    willChange: 'filter',
    transform: 'translateZ(0)',
  };

  const glow1Style: React.CSSProperties = {
    ...inheritRadius,
    borderWidth: thickness,
    borderStyle: 'solid',
    borderColor: hexToRgba(color, 0.4),
    filter: `blur(${0.5 + thickness * 0.25}px)`,
    opacity: 0.6,
    willChange: 'filter, opacity',
    transform: 'translateZ(0)',
  };

  const glow2Style: React.CSSProperties = {
    ...inheritRadius,
    borderWidth: thickness,
    borderStyle: 'solid',
    borderColor: color,
    filter: `blur(${2 + thickness * 0.5}px)`,
    opacity: 0.3,
    willChange: 'filter, opacity',
    transform: 'translateZ(0)',
  };

  const bgGlowStyle: React.CSSProperties = {
    ...inheritRadius,
    transform: 'scale(1.05) translateZ(0)',
    filter: 'blur(24px)',
    opacity: 0.2,
    zIndex: -1,
    background: `linear-gradient(-30deg, ${hexToRgba(color, 0.6)}, transparent, ${hexToRgba(color, 0.8)})`,
    willChange: 'filter, opacity, transform',
  };

  return (
    <div
      ref={rootRef}
      className={className}
      style={{ ...style, position: 'relative' }}
      {...rest}
    >
      <svg
        ref={svgRef}
        className="fixed -left-[10000px] -top-[10000px] w-[10px] h-[10px] opacity-[0.001] pointer-events-none"
        aria-hidden
        focusable="false"
      >
        <defs>
          <filter id={filterId} colorInterpolationFilters="sRGB" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="10" result="noise1" seed="1" />
            <feOffset in="noise1" dx="0" dy="0" result="offsetNoise1">
              <animate attributeName="dy" values="700; 0" dur="6s" repeatCount="indefinite" calcMode="linear" />
            </feOffset>

            <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="10" result="noise2" seed="1" />
            <feOffset in="noise2" dx="0" dy="0" result="offsetNoise2">
              <animate attributeName="dy" values="0; -700" dur="6s" repeatCount="indefinite" calcMode="linear" />
            </feOffset>

            <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="10" result="noise1" seed="2" />
            <feOffset in="noise1" dx="0" dy="0" result="offsetNoise3">
              <animate attributeName="dx" values="490; 0" dur="6s" repeatCount="indefinite" calcMode="linear" />
            </feOffset>

            <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="10" result="noise2" seed="2" />
            <feOffset in="noise2" dx="0" dy="0" result="offsetNoise4">
              <animate attributeName="dx" values="0; -490" dur="6s" repeatCount="indefinite" calcMode="linear" />
            </feOffset>

            <feComposite in="offsetNoise1" in2="offsetNoise2" result="part1" />
            <feComposite in="offsetNoise3" in2="offsetNoise4" result="part2" />
            <feBlend in="part1" in2="part2" mode="color-dodge" result="combinedNoise" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="combinedNoise"
              scale="20"
              xChannelSelector="R"
              yChannelSelector="B"
            />
          </filter>
        </defs>
      </svg>

      <div className="absolute inset-0 pointer-events-none" style={{ ...inheritRadius, zIndex: 10 }}>
        <div ref={strokeRef} className="absolute inset-0 box-border" style={strokeStyle} />
        <div className="absolute inset-0 box-border" style={glow1Style} />
        <div className="absolute inset-0 box-border" style={glow2Style} />
        <div className="absolute inset-0" style={bgGlowStyle} />
      </div>
      {children}
    </div>
  );
};

export default ElectricBorder;
