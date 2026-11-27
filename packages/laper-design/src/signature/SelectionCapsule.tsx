/**
 * [INPUT]: React, lucide-react ChevronDown, cn from ../utils, useDomSelectionRect from ../hooks, CSS @property --electric-angle & electric-rotate from styles/animations.css
 * [OUTPUT]: SelectionCapsule, SelectionCapsuleButton, SelectionCapsuleDivider, prop types, and re-exported useDomSelectionRect
 * [POS]: packages/laper-design/src/signature/SelectionCapsule.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { createContext, createElement, forwardRef, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../utils';

export {
  useDomSelectionRect,
  type DomSelectionSnapshot,
  type UseDomSelectionRectOptions,
} from '../hooks';

export type SelectionCapsuleVariant = 'pill' | 'panel';

export type SelectionCapsuleIcon = React.ComponentType<{
  size?: number;
  className?: string;
}>;

export interface SelectionCapsuleProps {
  children?: ReactNode;
  /** Maximum available width (px); switches from single-row pill to wrapped rounded panel when exceeded */
  maxWidth?: number;
  className?: string;
}

export interface SelectionCapsuleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: SelectionCapsuleIcon;
  menu?: boolean;
  className?: string;
  children?: ReactNode;
}

const CONIC =
  'conic-gradient(from var(--electric-angle,0deg), transparent 0%, var(--tech-green) 20%, transparent 45%)';
const SPIN = 'electric-rotate 3.5s linear infinite';
const MASK = 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)';
const RING_STYLE: React.CSSProperties = {
  background: CONIC,
  padding: 1.5,
  WebkitMask: MASK,
  WebkitMaskComposite: 'xor',
  mask: MASK,
  maskComposite: 'exclude',
  animation: SPIN,
};
const BLOOM_STYLE: React.CSSProperties = { background: CONIC, animation: SPIN };

const CapsuleShape = createContext<SelectionCapsuleVariant>('pill');
const SHELL_RADIUS: Record<SelectionCapsuleVariant, string> = {
  pill: 'rounded-full',
  panel: 'rounded-xl',
};

function keepSelection(event: React.MouseEvent<HTMLDivElement>) {
  if (event.currentTarget.contains(event.target as Node)) event.preventDefault();
}

export const SelectionCapsule = forwardRef<HTMLDivElement, SelectionCapsuleProps>(function SelectionCapsule(
  { children, maxWidth, className },
  ref,
) {
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const naturalWidth = useRef(0);
  const [shape, setShape] = useState<SelectionCapsuleVariant>('pill');

  useLayoutEffect(() => {
    if (!maxWidth) {
      if (shape !== 'pill') setShape('pill');
      return;
    }
    if (shape === 'pill') naturalWidth.current = bodyRef.current?.offsetWidth ?? 0;
    const next: SelectionCapsuleVariant = naturalWidth.current > maxWidth ? 'panel' : 'pill';
    if (next !== shape) setShape(next);
  }, [maxWidth, shape, children]);

  const radius = SHELL_RADIUS[shape];
  return (
    <CapsuleShape.Provider value={shape}>
      <div ref={ref} className={cn('laper-selection-capsule group relative inline-flex isolate', className)}>
        <span
          aria-hidden
          className={cn(
            'laper-selection-capsule__bloom pointer-events-none absolute -inset-[3px] opacity-40 blur-[5px] transition-opacity duration-200 group-hover:opacity-0',
            radius,
          )}
          style={BLOOM_STYLE}
        />
        <span
          aria-hidden
          className={cn(
            'laper-selection-capsule__ring pointer-events-none absolute -inset-px opacity-70 transition-opacity duration-200 group-hover:opacity-0',
            radius,
          )}
          style={RING_STYLE}
        />
        <div
          ref={bodyRef}
          onMouseDown={keepSelection}
          style={shape === 'panel' ? { maxWidth } : undefined}
          className={cn(
            'relative z-10 select-none',
            'bg-gradient-to-b from-background to-muted border border-border/70',
            'shadow-[0_3px_10px_rgba(0,0,0,0.14),0_1px_0_0_rgba(255,255,255,0.65)_inset]',
            'dark:shadow-[0_3px_12px_rgba(0,0,0,0.45),0_1px_0_0_rgba(255,255,255,0.07)_inset]',
            'transition-transform duration-150 hover:-translate-y-px active:translate-y-0',
            shape === 'panel' ? 'flex flex-wrap items-center justify-center gap-y-0.5 p-1' : 'inline-flex items-center h-9 px-1',
            radius,
          )}
        >
          {children}
        </div>
      </div>
    </CapsuleShape.Provider>
  );
});

export const SelectionCapsuleButton = forwardRef<HTMLButtonElement, SelectionCapsuleButtonProps>(
  function SelectionCapsuleButton({ icon, menu = false, className, children, ...rest }, ref) {
    const shape = useContext(CapsuleShape);
    return (
      <button
        ref={ref}
        type="button"
        aria-haspopup={menu ? 'menu' : undefined}
        {...rest}
        className={cn(
          'inline-flex h-7 shrink-0 items-center gap-2 px-4',
          shape === 'panel' ? 'rounded-lg' : 'rounded-full',
          'text-sm font-semibold text-foreground whitespace-nowrap cursor-pointer',
          'transition-colors duration-150 enabled:hover:bg-foreground/5 enabled:active:bg-foreground/10',
          'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary/65',
          'disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
      >
        {icon && createElement(icon, { size: 16, className: 'shrink-0 text-primary' })}
        <span>{children}</span>
        {menu && <ChevronDown size={12} className="-ml-1 shrink-0 text-muted-foreground" />}
      </button>
    );
  },
);

export function SelectionCapsuleDivider() {
  const shape = useContext(CapsuleShape);
  if (shape === 'panel') return null;
  return <span aria-hidden className="mx-0.5 h-4 w-px shrink-0 bg-border/60 dark:bg-white/[0.08]" />;
}

export default SelectionCapsule;
