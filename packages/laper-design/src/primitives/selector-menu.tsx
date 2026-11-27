/**
 * [INPUT]: React, cn from ../utils, selector-menu-styles contract
 * [OUTPUT]: SelectorMenuItem component and SelectorMenuItemProps type
 * [POS]: packages/laper-design/src/primitives/selector-menu.tsx — row button primitive for custom popover/dropdown selectors
 * [PROTOCOL]: Update this header on change.
 */

import * as React from 'react';
import { cn } from '../utils';
import { SELECTOR_ITEM_CLASS, selectorItemHighlight } from './selector-menu-styles';

export interface SelectorMenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

export const SelectorMenuItem = React.forwardRef<HTMLButtonElement, SelectorMenuItemProps>(
  ({ selected, className, children, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      className={cn(SELECTOR_ITEM_CLASS, selectorItemHighlight(selected), className)}
      {...props}
    >
      {children}
    </button>
  ),
);
SelectorMenuItem.displayName = 'SelectorMenuItem';
