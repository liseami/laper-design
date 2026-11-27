/**
 * [INPUT]: React, cn from ../utils
 * [OUTPUT]: MenuRowButton component and MenuRowButtonProps / MenuRowJustify / MenuRowAlign / MenuRowTone types
 * [POS]: packages/laper-design/src/primitives/MenuRowButton.tsx — full-width row button matching DropdownMenuItem visual cadence for custom floating menus
 * [PROTOCOL]: Update this header on change.
 */

import React, { forwardRef, memo } from 'react';
import { cn } from '../utils';

export type MenuRowJustify = 'start' | 'between';
export type MenuRowAlign = 'center' | 'start';
export type MenuRowTone = 'default' | 'primary';

const JUSTIFY: Record<MenuRowJustify, string> = {
  start: '',
  between: 'justify-between',
};
const ALIGN: Record<MenuRowAlign, string> = {
  center: 'items-center',
  start: 'items-start',
};
const TONE: Record<MenuRowTone, string> = {
  default: 'hover:bg-accent',
  primary: 'hover:bg-primary/10',
};

export interface MenuRowButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  as?: 'button' | 'div';
  justify?: MenuRowJustify;
  align?: MenuRowAlign;
  tone?: MenuRowTone;
}

export const MenuRowButton = memo(
  forwardRef<HTMLElement, MenuRowButtonProps>(
    (
      {
        as = 'button',
        justify = 'start',
        align = 'center',
        tone = 'default',
        className,
        children,
        ...props
      },
      ref,
    ) => {
      const mergedClass = cn(
        'w-full flex gap-2 px-2 py-2 rounded-lg text-left transition-colors cursor-pointer disabled:cursor-wait',
        ALIGN[align] || ALIGN.center,
        JUSTIFY[justify] || '',
        TONE[tone] || TONE.default,
        className,
      );

      if (as === 'div') {
        return (
          <div
            ref={ref as React.Ref<HTMLDivElement>}
            className={mergedClass}
            {...(props as React.HTMLAttributes<HTMLDivElement>)}
          >
            {children}
          </div>
        );
      }

      return (
        <button
          ref={ref as React.Ref<HTMLButtonElement>}
          type="button"
          className={mergedClass}
          {...props}
        >
          {children}
        </button>
      );
    },
  ),
);

MenuRowButton.displayName = 'MenuRowButton';

export default MenuRowButton;
