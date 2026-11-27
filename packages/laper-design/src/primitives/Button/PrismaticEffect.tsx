/**
 * [INPUT]: React, framer-motion, RENDER_CAPS from ../../utils, tokens/themeAccent, constants, EmphasisEffect, optional lazy PrismaticBurst from ../../effects
 * [OUTPUT]: PrismaticEffect component and PrismaticEffectProps type
 * [POS]: packages/laper-design/src/primitives/Button/PrismaticEffect.tsx — WebGL prismatic surface with pure-CSS fallback and live theme-accent synchronization
 * [PROTOCOL]: Update this header on change.
 */

import React, { lazy, Suspense, memo, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RENDER_CAPS } from '../../utils';
import {
  deriveThemeAccent,
  normalizeHexColor,
  THEME_ACCENT_CHANGE_EVENT,
  THEME_ACCENT_STYLE_ATTR,
  type ThemeAccentPalette,
} from '../../tokens/themeAccent';
import {
  PRISMATIC_CONFIG,
  PRISMATIC_THEMES,
  PRISMATIC_EMPHASIS_VARS,
  emphasisStyle,
} from './constants';
import EmphasisEffect from './EmphasisEffect';

function buildAccentPrismaticColors(palette: ThemeAccentPalette): readonly string[] {
  return [
    '#0a0a09',
    palette.light.primaryHover,
    palette.light.primary,
    palette.dark.primary,
    palette.dark.primaryHover,
    palette.light.primary,
  ];
}

function readActivePrismaticColors(): readonly string[] | null {
  if (typeof document === 'undefined') return null;
  const styleEl = document.querySelector<HTMLStyleElement>(`style[${THEME_ACCENT_STYLE_ATTR}]`);
  const hex = styleEl?.getAttribute(THEME_ACCENT_STYLE_ATTR);
  if (!hex || !normalizeHexColor(hex)) return null;
  return buildAccentPrismaticColors(deriveThemeAccent(hex));
}

interface PrismaticBurstRenderProps {
  intensity?: number;
  speed?: number;
  animationType?: string;
  colors?: readonly string[];
  distort?: number;
  rayCount?: number;
  mixBlendMode?: string;
  paused?: boolean;
  performanceMode?: string;
}

const EmptyBurst: React.FC<PrismaticBurstRenderProps> = () => null;

const LazyPrismaticBurst = lazy(async () => {
  try {
    const mod = (await import('../../effects')) as Record<string, unknown>;
    const candidate = mod.PrismaticBurst as
      | React.ComponentType<PrismaticBurstRenderProps>
      | undefined;
    return { default: candidate ?? EmptyBurst };
  } catch {
    return { default: EmptyBurst };
  }
});

const ISOLATED_BLUR_STYLE: React.CSSProperties = {
  transform: 'translateZ(0)',
  backfaceVisibility: 'hidden',
  contain: 'strict',
  filter: 'blur(6px)',
};

const WEBKIT_PRIMARY_STYLE = emphasisStyle('primary') as React.CSSProperties;

export interface PrismaticEffectProps {
  isLoading?: boolean;
  isHovered?: boolean;
  paused?: boolean;
  theme?: string;
  palette?: { gradient?: string; colors?: readonly string[]; glow?: string };
  specularHighlight?: { x: string; y: string };
}

const PrismaticEffect = memo(
  ({
    isLoading,
    isHovered,
    paused = false,
    theme = 'green',
    palette: paletteProp,
  }: PrismaticEffectProps) => {
    const usesThemeAccent = theme === 'green' && !paletteProp?.colors;
    const [accentColors, setAccentColors] = useState<readonly string[] | null>(() =>
      usesThemeAccent ? readActivePrismaticColors() : null,
    );

    useEffect(() => {
      if (!usesThemeAccent || typeof window === 'undefined') return undefined;
      const sync = (event?: Event) => {
        const custom = event as CustomEvent<ThemeAccentPalette | null> | undefined;
        if (custom && 'detail' in custom) {
          setAccentColors(custom.detail ? buildAccentPrismaticColors(custom.detail) : null);
        } else {
          setAccentColors(readActivePrismaticColors());
        }
      };
      sync();
      window.addEventListener(THEME_ACCENT_CHANGE_EVENT, sync);
      return () => {
        window.removeEventListener(THEME_ACCENT_CHANGE_EVENT, sync);
      };
    }, [usesThemeAccent]);

    if (!RENDER_CAPS.allowWebGLPrismatic) {
      return (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-(--btn-emphasis-bg)"
          style={WEBKIT_PRIMARY_STYLE}
        >
          <EmphasisEffect />
        </span>
      );
    }

    const fallbackTheme = PRISMATIC_THEMES[theme] ?? PRISMATIC_THEMES.green;
    const palette = {
      gradient: paletteProp?.gradient ?? fallbackTheme.gradient,
      colors: paletteProp?.colors ?? (usesThemeAccent && accentColors ? accentColors : fallbackTheme.colors),
      glow: paletteProp?.glow ?? fallbackTheme.glow,
    };

    return (
      <>
        <div
          className="absolute inset-0"
          style={{ background: palette.gradient }}
        />

        {!isLoading && (
          <div
            className="absolute inset-0 overflow-hidden"
            style={ISOLATED_BLUR_STYLE}
          >
            <Suspense fallback={null}>
              <LazyPrismaticBurst
                {...PRISMATIC_CONFIG}
                colors={palette.colors}
                paused={paused}
                performanceMode="high"
              />
            </Suspense>
          </div>
        )}

        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-[inherit] pointer-events-none"
          style={PRISMATIC_EMPHASIS_VARS as React.CSSProperties}
        >
          <EmphasisEffect />
        </span>

        <motion.div
          className="absolute inset-0 opacity-0 pointer-events-none"
          animate={{
            opacity: isHovered ? [0, 0.2, 0] : 0,
            scale: isHovered ? [1, 1.3, 1.6] : 1,
          }}
          transition={{
            duration: 1.2,
            repeat: isHovered ? Infinity : 0,
            ease: 'easeOut',
          }}
          style={{
            background: `radial-gradient(circle, ${palette.glow}, transparent 70%)`,
          }}
        />
      </>
    );
  },
);

PrismaticEffect.displayName = 'PrismaticEffect';

export default PrismaticEffect;
