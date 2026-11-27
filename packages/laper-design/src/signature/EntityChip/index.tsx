/**
 * [INPUT]: React, getColorByStringSeed from ../../tokens, cn from ../../utils, ./EntityChip.css
 * [OUTPUT]: Monogram tinted circular badge, EntityChip inline entity pill, and prop types
 * [POS]: packages/laper-design/src/signature/EntityChip/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { useEffect, useState } from 'react';
import { getColorByStringSeed } from '../../tokens';
import { cn } from '../../utils';
import './EntityChip.css';

export interface MonogramProps {
  /** Base entity color; background, foreground, and ring derive via color-mix */
  color: string;
  /** Fallback glyph (typically the first character of the entity name) */
  children?: React.ReactNode;
  /** Optional avatar image URL; gracefully falls back to children on error */
  imageSrc?: string;
  /** Accessible alt text for imageSrc */
  imageAlt?: string;
  className?: string;
}

export const Monogram = ({ color, children, imageSrc, imageAlt = '', className }: MonogramProps) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageSrc]);

  return (
    <span
      className={cn(
        'entity-monogram flex size-4 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-semibold leading-none',
        className,
      )}
      style={{ '--entity-color': color } as React.CSSProperties}
    >
      {imageSrc && !failed ? (
        <img
          src={imageSrc}
          alt={imageAlt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        children
      )}
    </span>
  );
};

export interface EntityChipProps {
  /** Entity display name and default color seed */
  name: string;
  /** Optional explicit color (defaults to deterministic color from laperColors) */
  color?: string;
  /** Custom monogram content (defaults to first character of name) */
  monogram?: React.ReactNode;
  /** Optional avatar image URL */
  imageSrc?: string;
  className?: string;
}

export const EntityChip = ({ name, color, monogram, imageSrc, className }: EntityChipProps) => (
  <span
    className={cn(
      'mx-0.5 inline-flex items-center gap-1 rounded-full bg-muted py-px pl-0.5 pr-1.5 align-middle ring-1 ring-hairline',
      className,
    )}
  >
    <Monogram color={color ?? getColorByStringSeed(name)} imageSrc={imageSrc} imageAlt={name}>
      {monogram ?? Array.from(name)[0]}
    </Monogram>
    <span className="text-sm font-medium text-foreground">{name}</span>
  </span>
);

export default EntityChip;
