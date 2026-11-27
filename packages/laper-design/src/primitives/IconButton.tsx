/**
 * [INPUT]: React, Tooltip primitives from ./tooltip, cn from ../utils
 * [OUTPUT]: IconButton component and IconButtonProps type
 * [POS]: packages/laper-design/src/primitives/IconButton.tsx — icon-only button with built-in Tooltip when title is provided
 * [PROTOCOL]: Update this header on change.
 */

import React, { memo, forwardRef } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';
import { cn } from '../utils';

const SIZE_CONFIG = {
  sm: {
    padding: 'p-1',
    iconSize: 14,
  },
  md: {
    padding: 'p-1.5',
    iconSize: 16,
  },
  lg: {
    padding: 'p-2',
    iconSize: 18,
  },
} as const;

export type IconButtonSize = keyof typeof SIZE_CONFIG;

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  size?: IconButtonSize;
  /** Accessible label; when provided, also renders a hover Tooltip */
  title?: string;
  tooltipSide?: 'top' | 'bottom' | 'left' | 'right';
}

interface IconElementProps {
  size?: number | string;
  className?: string;
  'aria-hidden'?: boolean;
}

const IconButton = memo(
  forwardRef<HTMLButtonElement, IconButtonProps>(
    (
      {
        icon,
        size = 'md',
        onClick,
        disabled = false,
        title,
        tooltipSide = 'top',
        className = '',
        type = 'button',
        'aria-label': ariaLabelProp,
        ...props
      },
      ref,
    ) => {
      const config = SIZE_CONFIG[size] || SIZE_CONFIG.md;
      const ariaLabel = ariaLabelProp ?? title;

      const clonedIcon = React.isValidElement<IconElementProps>(icon)
        ? React.cloneElement(icon, {
            size: icon.props.size ?? config.iconSize,
            className: cn('text-foreground', icon.props.className),
            'aria-hidden': true,
          })
        : icon;

      const button = (
        <button
          ref={ref}
          type={type}
          onClick={onClick}
          disabled={disabled}
          aria-label={ariaLabel}
          data-icon-button=""
          data-tooltip-disabled="true"
          className={cn(
            config.padding,
            'rounded-xl transition-colors duration-200 hover:bg-accent',
            'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
            className,
          )}
          {...props}
        >
          {clonedIcon}
        </button>
      );

      if (!title) return button;

      return (
        <Tooltip>
          <TooltipTrigger asChild>{button}</TooltipTrigger>
          <TooltipContent side={tooltipSide}>{title}</TooltipContent>
        </Tooltip>
      );
    },
  ),
);

IconButton.displayName = 'IconButton';

export { IconButton };
export default IconButton;
