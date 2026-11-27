/**
 * [INPUT]: React
 * [OUTPUT]: NumberStepper component and NumberStepperProps / NumberStepperLabels types
 * [POS]: packages/laper-design/src/primitives/NumberStepper.tsx — numeric stepper with clamped increment/decrement buttons
 * [PROTOCOL]: Update this header on change.
 */

import { useState, useCallback, useId } from 'react';

export interface NumberStepperLabels {
  decrease?: string;
  increase?: string;
  input?: string;
}

export interface NumberStepperProps {
  value?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  label?: string;
  labels?: NumberStepperLabels;
  className?: string;
}

const NumberStepper = ({
  value = 0,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  label,
  labels,
  className = '',
}: NumberStepperProps) => {
  const inputId = useId();
  const [leftHovered, setLeftHovered] = useState(false);
  const [rightHovered, setRightHovered] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);

  const isMinReached = value <= min;
  const isMaxReached = value >= max;

  const decreaseLabel = labels?.decrease ?? 'Decrease';
  const increaseLabel = labels?.increase ?? 'Increase';
  const inputAriaLabel = label || labels?.input || 'Number input';

  const handleDecrease = useCallback(() => {
    if (disabled || isMinReached) return;
    onChange?.(Math.max(min, value - step));
  }, [disabled, isMinReached, min, value, step, onChange]);

  const handleIncrease = useCallback(() => {
    if (disabled || isMaxReached) return;
    onChange?.(Math.min(max, value + step));
  }, [disabled, isMaxReached, max, value, step, onChange]);

  const getButtonStyle = (isHovered: boolean, isDisabled: boolean) => ({
    boxShadow:
      isHovered && !isDisabled
        ? '0 0 0 3px color-mix(in srgb, var(--primary) 20%, transparent)'
        : 'none',
  });

  const inputStyle = {
    borderColor: inputFocused ? 'var(--primary)' : 'var(--border)',
    boxShadow: inputFocused ? 'var(--glow-primary)' : 'none',
  };

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label
          className="block mb-1.5 text-sm font-medium text-muted-foreground"
          htmlFor={inputId}
        >
          {label}
        </label>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleDecrease}
          disabled={disabled || isMinReached}
          onMouseEnter={() => setLeftHovered(true)}
          onMouseLeave={() => setLeftHovered(false)}
          aria-label={decreaseLabel}
          className={`w-9 h-9 flex items-center justify-center rounded-lg border border-border bg-muted transition-[transform,box-shadow,border-color] duration-200 ${
            disabled || isMinReached
              ? 'opacity-40 cursor-not-allowed'
              : 'cursor-pointer hover:scale-105 active:scale-95'
          } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40`}
          style={getButtonStyle(leftHovered, disabled || isMinReached)}
        >
          <svg
            className="w-4 h-4 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        <input
          id={inputId}
          type="number"
          name={inputId}
          autoComplete="off"
          aria-label={inputAriaLabel}
          value={value}
          onChange={(e) => {
            const val = parseInt(e.target.value, 10);
            if (Number.isNaN(val)) return;
            const clamped = Math.max(min, Math.min(max, val));
            onChange?.(clamped);
          }}
          onFocus={() => setInputFocused(true)}
          onBlur={() => setInputFocused(false)}
          disabled={disabled}
          className={`flex-1 min-w-15 h-9 px-3 text-center bg-input text-foreground text-sm font-medium rounded-lg border transition-[border-color,box-shadow] duration-200 focus:outline-none ${
            disabled ? 'opacity-60 cursor-not-allowed' : ''
          } [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
          style={inputStyle}
        />

        <button
          type="button"
          onClick={handleIncrease}
          disabled={disabled || isMaxReached}
          onMouseEnter={() => setRightHovered(true)}
          onMouseLeave={() => setRightHovered(false)}
          aria-label={increaseLabel}
          className={`w-9 h-9 flex items-center justify-center rounded-lg border border-border bg-muted transition-[transform,box-shadow,border-color] duration-200 ${
            disabled || isMaxReached
              ? 'opacity-40 cursor-not-allowed'
              : 'cursor-pointer hover:scale-105 active:scale-95'
          } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40`}
          style={getButtonStyle(rightHovered, disabled || isMaxReached)}
        >
          <svg
            className="w-4 h-4 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};

export { NumberStepper };
export default NumberStepper;
