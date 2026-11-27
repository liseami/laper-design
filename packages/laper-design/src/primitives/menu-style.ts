/**
 * [INPUT]: Global menu motion classes (.laper-menu-motion, .laper-submenu-motion) and theme shadow tokens
 * [OUTPUT]: Shared menu surface, motion, item, and separator className constants
 * [POS]: packages/laper-design/src/primitives/menu-style.ts — single source of truth for DropdownMenu, ContextMenu, Select, and Popover
 * [PROTOCOL]: Update this header on change.
 */

export const MENU_SURFACE_CLASS =
  'rounded-xl border border-border/60 bg-background text-foreground shadow-[var(--shadow-lg)]';

export const MENU_CONTENT_MOTION_CLASS = 'laper-menu-motion';

export const SUBMENU_CONTENT_MOTION_CLASS = 'laper-submenu-motion';

export const MENU_ITEM_CLASS =
  'relative flex cursor-default select-none items-center gap-2 rounded-lg px-2 py-2 text-sm text-foreground outline-none transition-colors hover:bg-accent focus:bg-accent data-[disabled]:pointer-events-none data-[disabled]:opacity-50';

export const MENU_SEPARATOR_CLASS = 'my-1 h-px bg-border';
