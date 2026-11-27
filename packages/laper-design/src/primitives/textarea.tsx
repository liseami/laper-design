/**
 * [INPUT]: React, cn from ../utils, CARET_ATTR/NATIVE_CARET from ../caret
 * [OUTPUT]: Textarea (and TextArea alias) component and TextareaProps type
 * [POS]: packages/laper-design/src/primitives/textarea.tsx — multi-line text input primitive with optional primary glow
 * [PROTOCOL]: Update this header on change.
 */

import * as React from 'react';
import { cn } from '../utils';
import { CARET_ATTR, NATIVE_CARET } from '../caret';

export interface TextareaProps extends React.ComponentProps<'textarea'> {
  label?: string;
  /** Opt out of the global smooth caret overlay for specialized inputs */
  nativeCaret?: boolean;
  /** Enable primary border & outer glow on hover/focus (default true; pass false inside card surfaces) */
  glow?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      label,
      nativeCaret = false,
      glow = true,
      style,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const textareaId = props.id ?? generatedId;
    const [isHovered, setIsHovered] = React.useState(false);
    const [isFocused, setIsFocused] = React.useState(false);

    const isActive = glow && (isHovered || isFocused);

    return (
      <div className="w-full">
        {label && (
          <label
            className="block mb-1.5 text-xs font-bold text-foreground"
            htmlFor={textareaId}
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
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
            'flex w-full min-h-20 px-3 py-2',
            'bg-input',
            'text-foreground text-base leading-relaxed',
            'placeholder:text-muted-foreground',
            'rounded-xl',
            'border transition-[border-color,box-shadow] duration-200',
            'resize-vertical',
            'disabled:opacity-60 disabled:cursor-not-allowed',
            'focus:outline-none focus-visible:outline-none',
            className,
          )}
          style={
            glow
              ? {
                  borderColor: isActive ? 'var(--primary)' : 'var(--border)',
                  boxShadow: isActive ? 'var(--glow-primary)' : 'none',
                  ...style,
                }
              : {
                  borderColor: 'var(--border)',
                  ...style,
                }
          }
        />
      </div>
    );
  },
);
Textarea.displayName = 'Textarea';

export { Textarea, Textarea as TextArea };
export default Textarea;
