/**
 * [INPUT]: React forwardRef/useRef/useState, DUR/EASE_CSS from ../../motion, cn from ../../utils
 * [OUTPUT]: GlideMenu single-layer gliding hover highlight container, GlideMenuRow, and prop types
 * [POS]: packages/laper-design/src/ai/GlideMenu/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import React, { forwardRef, useRef, useState } from 'react';
import { DUR, EASE_CSS } from '../../motion';
import { cn } from '../../utils';

const GLIDE_TRANSITION = [
  `top ${DUR.quick}s ${EASE_CSS.layoutEase}`,
  `height ${DUR.quick}s ${EASE_CSS.layoutEase}`,
  `opacity ${DUR.fast}s ${EASE_CSS.out}`,
].join(', ');

export interface GlideMenuProps {
  children: React.ReactNode;
  className?: string;
  /** Visual classes for the sliding highlight layer */
  highlightClassName?: string;
  /** CSS selector used to locate highlightable rows */
  rowSelector?: string;
}

export const GlideMenu = ({
  children,
  className,
  highlightClassName = 'rounded-lg bg-hover',
  rowSelector = '[data-menu-row]',
}: GlideMenuProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ top: number; height: number } | null>(null);
  const [visible, setVisible] = useState(false);

  const moveTo = (target: EventTarget | null) => {
    const container = ref.current;
    if (!(target instanceof Element) || !container) return;
    const row = target.closest(rowSelector);
    if (!(row instanceof HTMLElement) || !container.contains(row)) return;
    const containerRect = container.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    setBox({ top: rowRect.top - containerRect.top, height: rowRect.height });
    setVisible(true);
  };

  return (
    <div
      ref={ref}
      onMouseOver={(event) => moveTo(event.target)}
      onMouseLeave={() => setVisible(false)}
      onFocusCapture={(event) => moveTo(event.target)}
      onBlurCapture={(event) => {
        if (!ref.current?.contains(event.relatedTarget as Node | null)) setVisible(false);
      }}
      className={cn('group/glide-menu relative', className)}
    >
      <span
        aria-hidden
        className={cn('pointer-events-none absolute inset-x-0', highlightClassName)}
        style={{
          top: box?.top ?? 0,
          height: box?.height ?? 0,
          opacity: box && visible ? 1 : 0,
          transition: GLIDE_TRANSITION,
        }}
      />
      {children}
    </div>
  );
};

export interface GlideMenuRowProps extends React.ButtonHTMLAttributes<HTMLElement> {
  as?: 'button' | 'div';
}

export const GlideMenuRow = forwardRef<HTMLElement, GlideMenuRowProps>(function GlideMenuRow(
  { as = 'button', type, className, ...rest },
  ref,
) {
  const Comp = as as React.ElementType;
  return (
    <Comp
      ref={ref}
      data-menu-row=""
      type={as === 'button' ? (type ?? 'button') : undefined}
      className={cn('relative z-10', className)}
      {...rest}
    />
  );
});

export default GlideMenu;
