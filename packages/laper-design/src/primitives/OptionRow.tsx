/**
 * [INPUT]: React, cn from ../utils
 * [OUTPUT]: OptionRow component and OptionRowProps / OptionRowIcon types
 * [POS]: packages/laper-design/src/primitives/OptionRow.tsx — unified single/multi-select capsule row with circular dot indicator
 * [PROTOCOL]: Update this header on change.
 */

import React from 'react';
import { cn } from '../utils';

export type OptionRowIcon = React.ComponentType<{
  size?: number | string;
  className?: string;
}>;

export interface OptionRowProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: OptionRowIcon;
  iconColor?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  selected?: boolean;
}

const OptionRow = ({
  label,
  subtitle,
  icon: Icon,
  iconColor,
  leading,
  trailing,
  selected = false,
  onClick,
  disabled = false,
  className,
  style,
  ...rest
}: OptionRowProps) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={disabled ? undefined : onClick}
    disabled={disabled}
    className={cn(
      'flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left shadow-sm transition-colors duration-150',
      selected
        ? 'bg-background text-foreground'
        : 'border-border bg-background text-muted-foreground',
      disabled
        ? 'opacity-60 cursor-default'
        : !selected && 'hover:bg-accent hover:text-foreground',
      className,
    )}
    style={
      selected
        ? {
            borderColor: 'var(--primary)',
            boxShadow: 'var(--glow-primary)',
            ...style,
          }
        : style
    }
    {...rest}
  >
    {leading}

    {Icon && (
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted"
        style={
          selected && iconColor
            ? { color: iconColor, backgroundColor: `${iconColor}12` }
            : undefined
        }
      >
        <Icon size={20} />
      </span>
    )}

    <span className="min-w-0 flex-1">
      <span className={cn('block truncate text-sm', selected && 'font-medium')}>
        {label}
      </span>
      {subtitle && (
        <span className="mt-0.5 block text-xs text-muted-foreground/70">
          {subtitle}
        </span>
      )}
    </span>

    {trailing}

    <span
      className={cn(
        'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-150',
        selected
          ? 'border-primary bg-primary'
          : 'border-muted-foreground/50 bg-background',
      )}
    >
      {selected && <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />}
    </span>
  </button>
);

export { OptionRow };
export default OptionRow;
