/**
 * [INPUT]: cn from ../utils; MENU_ITEM_CLASS and MENU_SURFACE_CLASS from ./menu-style
 * [OUTPUT]: SELECTOR_MENU_CLASS, SELECTOR_ITEM_CLASS, and selectorItemHighlight helper
 * [POS]: packages/laper-design/src/primitives/selector-menu-styles.ts — visual tokens for lightweight selector lists
 * [PROTOCOL]: Update this header on change.
 */

import { cn } from '../utils';
import { MENU_ITEM_CLASS, MENU_SURFACE_CLASS } from './menu-style';

export const SELECTOR_MENU_CLASS = cn(
  MENU_SURFACE_CLASS,
  'p-1.5 text-sm max-h-[240px] overflow-y-auto',
);

export const SELECTOR_ITEM_CLASS = cn(
  MENU_ITEM_CLASS,
  'w-full px-2.5 text-left',
);

export function selectorItemHighlight(selected?: boolean): string {
  return selected ? 'bg-primary/10' : 'hover:bg-accent';
}
