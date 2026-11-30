/**
 * [INPUT]: React, framer-motion, RENDER_CAPS from ../../utils, PRISMATIC_THEMES/emphasisStyle from ./constants, EmphasisEffect
 * [OUTPUT]: PrismaticEffect component and PrismaticEffectProps type
 * [POS]: packages/laper-design/src/primitives/Button/PrismaticEffect.tsx — pure-CSS prismatic surface (gradient + emphasis + hover glow) for Button variant="prismatic"
 * [PROTOCOL]: Update this header on change.
 */

import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { RENDER_CAPS } from '../../utils';
import { PRISMATIC_THEMES, PRISMATIC_EMPHASIS_VARS, emphasisStyle } from './constants';
import EmphasisEffect from './EmphasisEffect';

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
  ({ isHovered, theme = 'green', palette: paletteProp }: PrismaticEffectProps) => {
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
      glow: paletteProp?.glow ?? fallbackTheme.glow,
    };

    return (
      <>
        <div
          className="absolute inset-0"
          style={{ background: palette.gradient }}
        />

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
