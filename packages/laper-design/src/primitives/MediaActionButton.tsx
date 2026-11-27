/**
 * [INPUT]: React, cn from ../utils
 * [OUTPUT]: MediaActionButton, MediaActionBar, and prop types
 * [POS]: packages/laper-design/src/primitives/MediaActionButton.tsx — surface-backed overlay action buttons for images and videos
 * [PROTOCOL]: Update this header on change.
 */

import React, { memo, forwardRef } from 'react';
import { cn } from '../utils';

export type MediaActionButtonSize = 'sm' | 'md';

export interface MediaActionButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  label?: string;
  size?: MediaActionButtonSize;
}

export interface MediaActionBarProps
  extends React.HTMLAttributes<HTMLDivElement> {
  size?: MediaActionButtonSize;
}

interface MediaIconProps {
  size?: number | string;
  'aria-hidden'?: boolean;
}

const SIZE_CONFIG: Record<
  MediaActionButtonSize,
  { box: string; iconSize: number }
> = {
  sm: { box: 'size-5 rounded-lg', iconSize: 14 },
  md: { box: 'size-7 rounded-xl', iconSize: 18 },
};

const BASE_CLASS =
  'flex cursor-pointer items-center justify-center border border-border bg-background text-foreground shadow-sm transition-colors hover:bg-accent disabled:cursor-default disabled:opacity-50';

export const MediaActionButton = memo(
  forwardRef<HTMLButtonElement, MediaActionButtonProps>(
    (
      {
        icon,
        label,
        size = 'sm',
        onClick,
        onMouseDown,
        disabled = false,
        className,
        type = 'button',
        ...props
      },
      ref,
    ) => {
      const config = SIZE_CONFIG[size] || SIZE_CONFIG.sm;
      const clonedIcon = React.isValidElement<MediaIconProps>(icon)
        ? React.cloneElement(icon, {
            size: icon.props.size ?? config.iconSize,
            'aria-hidden': true,
          })
        : icon;

      return (
        <button
          ref={ref}
          type={type}
          onClick={onClick}
          onMouseDown={(e) => {
            e.stopPropagation();
            onMouseDown?.(e);
          }}
          disabled={disabled}
          title={label}
          aria-label={label}
          className={cn(BASE_CLASS, config.box, className)}
          {...props}
        >
          {clonedIcon}
        </button>
      );
    },
  ),
);
MediaActionButton.displayName = 'MediaActionButton';

const BAR_SIZE_CONFIG: Record<MediaActionButtonSize, string> = {
  sm: 'top-2 right-2 gap-1',
  md: 'top-3 right-3 gap-1.5',
};

export const MediaActionBar = memo(
  forwardRef<HTMLDivElement, MediaActionBarProps>(
    ({ size = 'sm', className, children, ...props }, ref) => (
      <div
        ref={ref}
        className={cn(
          'absolute z-10 flex opacity-0 transition-opacity',
          BAR_SIZE_CONFIG[size] || BAR_SIZE_CONFIG.sm,
          className,
        )}
        data-no-drag="true"
        {...props}
      >
        {children}
      </div>
    ),
  ),
);
MediaActionBar.displayName = 'MediaActionBar';

export default MediaActionButton;
