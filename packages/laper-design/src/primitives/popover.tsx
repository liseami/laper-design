/**
 * [INPUT]: React, @radix-ui/react-popover, cn from ../utils, menu-style constants
 * [OUTPUT]: Popover, PopoverTrigger, PopoverContent, PopoverAnchor primitives
 * [POS]: packages/laper-design/src/primitives/popover.tsx — floating popover surface aligned with menu tokens
 * [PROTOCOL]: Update this header on change.
 */

import * as React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { cn } from '../utils';
import { MENU_CONTENT_MOTION_CLASS, MENU_SURFACE_CLASS } from './menu-style';

const Popover = PopoverPrimitive.Root;

const PopoverTrigger = PopoverPrimitive.Trigger;

const PopoverAnchor = PopoverPrimitive.Anchor;

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, align = 'center', sideOffset = 4, onWheel, ...props }, ref) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      onWheel={(e) => {
        e.stopPropagation();
        onWheel?.(e);
      }}
      className={cn(
        MENU_SURFACE_CLASS,
        MENU_CONTENT_MOTION_CLASS,
        'nowheel nodrag z-[9999] w-72 p-1.5 outline-none',
        className,
      )}
      {...props}
    />
  </PopoverPrimitive.Portal>
));
PopoverContent.displayName = PopoverPrimitive.Content.displayName;

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };
