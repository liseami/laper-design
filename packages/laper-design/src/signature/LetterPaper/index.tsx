/**
 * [INPUT]: framer-motion, EASE from ../../motion, cn from ../../utils
 * [OUTPUT]: LetterPaper perforated editorial stationery shell with optional paper texture and CSS paper surface fallback, LetterPaperProps
 * [POS]: packages/laper-design/src/signature/LetterPaper/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { motion } from 'framer-motion';
import { EASE } from '../../motion';
import { cn } from '../../utils';

export interface LetterPaperProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  /** Optional custom paper texture image URL; falls back to subtle CSS paper fiber surface */
  textureUrl?: string;
  className?: string;
  bodyClassName?: string;
}

const CSS_PAPER_SURFACE: React.CSSProperties = {
  backgroundImage: `
    radial-gradient(circle at 20% 20%, color-mix(in srgb, var(--foreground) 2.5%, transparent) 0, transparent 45%),
    repeating-linear-gradient(
      0deg,
      transparent 0px,
      transparent 27px,
      color-mix(in srgb, var(--foreground) 3%, transparent) 27px,
      color-mix(in srgb, var(--foreground) 3%, transparent) 28px
    )
  `,
};

export const LetterPaper = ({
  title,
  subtitle,
  children,
  textureUrl,
  className,
  bodyClassName,
}: LetterPaperProps) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: EASE.out }}
    className={cn(
      'bg-muted rounded-xl flex flex-col border border-border shadow-lg relative overflow-hidden',
      className,
    )}
  >
    {/* Top perforated tear strip */}
    <div className="h-2 border-b border-dashed border-border bg-[repeating-linear-gradient(90deg,var(--muted)_0px,var(--muted)_8px,var(--color-border)_8px,var(--color-border)_9px)]" />

    {/* Optional paper texture or CSS tactile surface fallback */}
    {textureUrl ? (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.35] bg-cover bg-center bg-no-repeat mix-blend-multiply"
        style={{ backgroundImage: `url(${textureUrl})` }}
      />
    ) : (
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={CSS_PAPER_SURFACE} />
    )}

    {(title || subtitle) && (
      <div className="pl-10 pr-6 py-4 border-b border-border/30 bg-gradient-to-b from-background to-muted relative">
        {title && <h3 className="text-xl font-bold text-foreground mb-1 last:mb-0">{title}</h3>}
        {subtitle && <p className="text-xs text-muted-foreground/70">{subtitle}</p>}
        <div aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 flex flex-col gap-2.5">
          <div className="w-2 h-2 rounded-full bg-border/50 ring-1 ring-border/40" />
          <div className="w-2 h-2 rounded-full bg-border/50 ring-1 ring-border/40" />
          <div className="w-2 h-2 rounded-full bg-border/50 ring-1 ring-border/40" />
        </div>
      </div>
    )}

    <div className={cn('relative z-10 flex-1 min-h-0 overflow-y-auto scrollbar-hide pl-10 pr-6 py-4', bodyClassName)}>
      {children}
    </div>
  </motion.div>
);

export default LetterPaper;
