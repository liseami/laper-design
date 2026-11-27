/**
 * [INPUT]: React CSSProperties/ReactNode and any CSS color token
 * [OUTPUT]: Keycap compact tactile keycap badge primitive and KeycapProps
 * [POS]: packages/laper-design/src/signature/Keycap/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type * as React from 'react';
import { cn } from '../../utils';

const buildKeycapStyle = (color: string): React.CSSProperties => ({
  color: `color-mix(in srgb, ${color} 56%, var(--muted-foreground))`,
  background: `linear-gradient(to bottom, color-mix(in srgb, ${color} 6%, var(--background)), color-mix(in srgb, ${color} 8%, var(--muted)))`,
  border: `1px solid color-mix(in srgb, ${color} 18%, var(--border))`,
  borderBottomWidth: '2px',
  borderBottomColor: `color-mix(in srgb, ${color} 34%, var(--border))`,
  boxSizing: 'border-box',
  fontFamily: 'var(--font-sans)',
  boxShadow: 'inset 0 1px 0 0 var(--laper-etch-highlight)',
  textShadow: '0 1px 0 var(--laper-etch-highlight)',
});

export interface KeycapProps {
  children: React.ReactNode;
  /** Base CSS color from which text, fill, rim, and bottom bevel derive */
  color: string;
  className?: string;
  style?: React.CSSProperties;
}

export const Keycap: React.FC<KeycapProps> = ({ children, color, className, style }) => (
  <kbd
    className={cn(
      'inline-flex h-[19px] min-w-0 max-w-full select-none items-center justify-center whitespace-nowrap rounded-[5px] px-1.5',
      'overflow-visible text-[9px] font-bold leading-[10px] tracking-normal',
      className,
    )}
    style={{ ...buildKeycapStyle(color), ...(style ?? {}) }}
  >
    {children}
  </kbd>
);

export default Keycap;
