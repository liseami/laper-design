/**
 * [INPUT]: ReactNode, cn from ../utils, co-located ./A4PaperStack.css
 * [OUTPUT]: A4PaperStack three-sheet editorial card stack, A4BindingRail, and prop types
 * [POS]: packages/laper-design/src/signature/A4PaperStack.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type { ReactNode } from 'react';
import { cn } from '../utils';
import './A4PaperStack.css';

export interface A4PaperStackProps {
  children?: ReactNode;
  interactive?: boolean;
  frontClassName?: string;
  className?: string;
}

export const A4PaperStack = ({ children, interactive = false, frontClassName, className }: A4PaperStackProps) => (
  <div className={cn('relative h-full w-full', interactive && 'a4-paper--interactive', className)}>
    <div aria-hidden="true" className="a4-paper-back absolute inset-0 rounded-sm border border-border" />
    <div aria-hidden="true" className="a4-paper-mid absolute inset-0 rounded-sm border border-border" />
    <div
      className={cn(
        'a4-paper-front relative h-full overflow-hidden rounded-sm border border-border',
        frontClassName,
      )}
    >
      {children}
    </div>
  </div>
);

export interface A4BindingRailProps {
  className?: string;
}

export const A4BindingRail = ({ className }: A4BindingRailProps) => (
  <div
    aria-hidden="true"
    className={cn('a4-binding-rail pointer-events-none absolute inset-y-0 left-0 w-6', className)}
  />
);

export default A4PaperStack;
