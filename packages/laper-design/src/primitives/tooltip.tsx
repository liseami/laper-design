/**
 * [INPUT]: React, @radix-ui/react-tooltip, cn from ../utils, global .laper-tooltip-motion & --tooltip-arrow-* tokens
 * [OUTPUT]: Tooltip, TooltipTrigger, TooltipContent, TooltipProvider, Tip, TooltipTone, TipProps,
 *           TOOLTIP_POPUP_CLASS, TOOLTIP_SIDE_OFFSET, TooltipArrowSvg
 * [POS]: packages/laper-design/src/primitives/tooltip.tsx — unified tooltip primitive with default and ink skins
 * [PROTOCOL]: Update this header on change.
 */

'use client';

import * as React from 'react';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { cn } from '../utils';

export const TOOLTIP_POPUP_CLASS =
  'flex flex-col rounded-md bg-background px-2.5 py-1.5 text-sm text-foreground shadow-md outline outline-border laper-tooltip-motion';

const TOOLTIP_INK_CLASS =
  'flex items-center rounded-full bg-foreground px-4 py-1.5 text-lg leading-tight font-medium whitespace-nowrap text-background shadow-md laper-tooltip-motion';

export const TOOLTIP_SIDE_OFFSET = 10;

export function TooltipArrowSvg(props: React.ComponentProps<'svg'>) {
  return (
    <svg width="20" height="10" viewBox="0 0 20 10" fill="none" {...props}>
      <path
        d="M9.66437 2.60207L4.80758 6.97318C4.07308 7.63423 3.11989 8 2.13172 8H0V10H20V8H18.5349C17.5468 8 16.5936 7.63423 15.8591 6.97318L11.0023 2.60207C10.622 2.2598 10.0447 2.25979 9.66437 2.60207Z"
        className="fill-background"
      />
      <path
        d="M8.99542 1.85876C9.75604 1.17425 10.9106 1.17422 11.6713 1.85878L16.5281 6.22989C17.0789 6.72568 17.7938 7.00001 18.5349 7.00001L15.89 7L11.0023 2.60207C10.622 2.2598 10.0447 2.2598 9.66436 2.60207L4.77734 7L2.13171 7.00001C2.87284 7.00001 3.58774 6.72568 4.13861 6.22989L8.99542 1.85876Z"
        fill="var(--tooltip-arrow-edge)"
      />
      <path
        d="M10.3333 3.34539L5.47654 7.71648C4.55842 8.54279 3.36693 9 2.13172 9H0V8H2.13172C3.11989 8 4.07308 7.63423 4.80758 6.97318L9.66437 2.60207C10.0447 2.25979 10.622 2.2598 11.0023 2.60207L15.8591 6.97318C16.5936 7.63423 17.5468 8 18.5349 8H20V9H18.5349C17.2998 9 16.1083 8.54278 15.1901 7.71648L10.3333 3.34539Z"
        fill="var(--tooltip-arrow-stroke)"
      />
    </svg>
  );
}

const TooltipProvider = ({
  delayDuration = 600,
  skipDelayDuration = 300,
  ...props
}: React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Provider>) => (
  <TooltipPrimitive.Provider
    delayDuration={delayDuration}
    skipDelayDuration={skipDelayDuration}
    {...props}
  />
);

const Tooltip = TooltipPrimitive.Root;

const TooltipTrigger = TooltipPrimitive.Trigger;

export type TooltipTone = 'default' | 'ink';

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content> & {
    tone?: TooltipTone;
  }
>(
  (
    {
      className,
      sideOffset = TOOLTIP_SIDE_OFFSET,
      tone = 'default',
      children,
      ...props
    },
    ref,
  ) => (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        className={cn(
          'z-[2147483647] max-w-(--radix-tooltip-content-available-width)',
          tone === 'ink' ? TOOLTIP_INK_CLASS : TOOLTIP_POPUP_CLASS,
          className,
        )}
        {...props}
      >
        {tone === 'ink' ? null : (
          <TooltipPrimitive.Arrow asChild width={20} height={10}>
            <TooltipArrowSvg
              style={{ transform: 'rotate(180deg) translateY(2px)' }}
            />
          </TooltipPrimitive.Arrow>
        )}
        {children}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  ),
);
TooltipContent.displayName = TooltipPrimitive.Content.displayName;

export interface TipProps {
  label: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  offset?: number;
  tone?: TooltipTone;
  disabled?: boolean;
  children: React.ReactElement;
}

function Tip({
  label,
  side = 'bottom',
  offset,
  tone = 'default',
  disabled = false,
  children,
}: TipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      {disabled ? null : (
        <TooltipContent tone={tone} side={side} sideOffset={offset}>
          {label}
        </TooltipContent>
      )}
    </Tooltip>
  );
}

export { Tip, Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
