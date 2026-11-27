/**
 * [INPUT]: React, @radix-ui/react-slot, cn from ../utils, calendar-button-variants
 * [OUTPUT]: CalendarButton internal component and CalendarButtonProps type
 * [POS]: packages/laper-design/src/primitives/calendar-button.tsx — isolated button primitive for Calendar day cells
 * [PROTOCOL]: Update this header on change.
 */

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '../utils';
import {
  calendarButtonVariants,
  type CalendarButtonVariantProps,
} from './calendar-button-variants';

export interface CalendarButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    CalendarButtonVariantProps {
  asChild?: boolean;
}

const CalendarButton = React.forwardRef<HTMLButtonElement, CalendarButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(calendarButtonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
CalendarButton.displayName = 'CalendarButton';

export { CalendarButton };
