/**
 * [INPUT]: React, CSS token --toggle-on
 * [OUTPUT]: Toggle (and LaperToggle alias) switch component and ToggleProps / LaperToggleProps types
 * [POS]: packages/laper-design/src/primitives/Toggle.tsx — squircle switch primitive with full-height square thumb
 * [PROTOCOL]: Update this header on change.
 */

import React, { memo } from 'react';
import { cn } from '../utils';

const SIZES = {
  sm: { track: 'h-4 w-8', thumb: 'w-4', slide: 'left-4' },
  base: { track: 'h-4.5 w-9', thumb: 'w-4.5', slide: 'left-4.5' },
  lg: { track: 'h-5 w-10', thumb: 'w-5', slide: 'left-5' },
} as const;

const SQUIRCLE =
  'rounded-[5px] supports-[corner-shape:squircle]:rounded-[10px] [corner-shape:squircle]';

export type ToggleSize = keyof typeof SIZES;

export interface ToggleProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  size?: ToggleSize;
}

export type LaperToggleProps = ToggleProps;

const ToggleImpl = ({
  checked = false,
  onChange,
  disabled = false,
  size = 'base',
  'aria-label': ariaLabel,
  className,
  style,
  ...rest
}: ToggleProps) => {
  const s = SIZES[size] || SIZES.base;
  const handleClick = () => {
    if (!disabled && onChange) onChange(!checked);
  };

  const mergedStyle: React.CSSProperties | undefined = checked
    ? ({
        '--toggle-ring': 'color-mix(in oklch, var(--toggle-on), black 10%)',
        ...style,
      } as React.CSSProperties)
    : style;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={handleClick}
      style={mergedStyle}
      className={cn(
        'relative inline-flex shrink-0 cursor-pointer items-center border-none p-0 ring',
        'transition-colors duration-150 ease-out motion-reduce:transition-none',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
        'disabled:cursor-not-allowed disabled:opacity-50',
        s.track,
        SQUIRCLE,
        checked
          ? 'bg-toggle-on ring-(--toggle-ring)'
          : 'bg-sidebar-accent ring-border',
        className,
      )}
      {...rest}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute top-0 bottom-0',
          s.thumb,
          SQUIRCLE,
          'shadow-[0_0_1px_0.5px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.08)]',
          'dark:shadow-[0_0_1px_0.5px_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.3)]',
          'transition-all duration-150 ease-out motion-reduce:transition-none',
          checked
            ? `${s.slide} bg-background dark:bg-[color-mix(in_oklch,var(--toggle-on),white_40%)]`
            : 'left-0 bg-background',
        )}
      />
    </button>
  );
};

const Toggle = memo(ToggleImpl);
Toggle.displayName = 'Toggle';

export { Toggle, Toggle as LaperToggle };
export default Toggle;
