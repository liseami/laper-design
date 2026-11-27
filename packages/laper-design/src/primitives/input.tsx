/**
 * [INPUT]: React, cn from ../utils, CARET_ATTR/NATIVE_CARET from ../caret
 * [OUTPUT]: Input component and InputProps type (bg-input + --glow-primary hover/focus ring)
 * [POS]: packages/laper-design/src/primitives/input.tsx — single-line text input primitive aligned to Button small height
 * [PROTOCOL]: Update this header on change.
 */

import * as React from 'react';
import { cn } from '../utils';
import { CARET_ATTR, NATIVE_CARET } from '../caret';

export interface InputProps extends React.ComponentProps<'input'> {
  label?: string;
  forceActive?: boolean;
  /** Opt out of the global smooth caret overlay for specialized inputs */
  nativeCaret?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type,
      label,
      forceActive = false,
      nativeCaret = false,
      style,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = props.id ?? generatedId;
    const [isHovered, setIsHovered] = React.useState(false);
    const [isFocused, setIsFocused] = React.useState(false);

    const isActive = forceActive || isHovered || isFocused;

    const inputElement = (
      <input
        id={inputId}
        type={type}
        ref={ref}
        {...props}
        {...(nativeCaret ? { [CARET_ATTR]: NATIVE_CARET } : {})}
        onMouseEnter={(e) => {
          setIsHovered(true);
          props.onMouseEnter?.(e);
        }}
        onMouseLeave={(e) => {
          setIsHovered(false);
          props.onMouseLeave?.(e);
        }}
        onFocus={(e) => {
          setIsFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setIsFocused(false);
          props.onBlur?.(e);
        }}
        className={cn(
          'flex w-full h-7 px-3',
          'bg-input',
          'text-foreground text-sm',
          'placeholder:text-muted-foreground',
          'rounded-xl',
          'border transition-[border-color,box-shadow] duration-200',
          'disabled:opacity-60 disabled:cursor-not-allowed',
          'focus:outline-none focus-visible:outline-none',
          className,
        )}
        style={{
          borderColor: isActive ? 'var(--primary)' : 'var(--border)',
          boxShadow: isActive ? 'var(--glow-primary)' : 'none',
          ...style,
        }}
      />
    );

    if (label) {
      return (
        <div className="flex flex-col gap-2">
          <label
            className="block text-sm font-medium text-muted-foreground"
            htmlFor={inputId}
          >
            {label}
          </label>
          {inputElement}
        </div>
      );
    }

    return inputElement;
  },
);
Input.displayName = 'Input';

export { Input };
