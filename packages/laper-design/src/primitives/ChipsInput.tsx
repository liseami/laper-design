/**
 * [INPUT]: React, lucide-react X icon, cn from ../utils
 * [OUTPUT]: ChipsInput component and ChipsInputProps / ChipsInputLabels types
 * [POS]: packages/laper-design/src/primitives/ChipsInput.tsx — inline multi-tag text input with Enter/comma/paste splitting
 * [PROTOCOL]: Update this header on change.
 */

import React, { useState, useRef, useCallback, useMemo } from 'react';
import { X } from 'lucide-react';
import { cn } from '../utils';

const SPLIT_REGEX = /[,;\n]+/;

export interface ChipsInputLabels {
  placeholder?: string;
  remove?: string;
}

export interface ChipsInputProps {
  value?: string[];
  onChange?: (chips: string[]) => void;
  placeholder?: string;
  labels?: ChipsInputLabels;
  disabled?: boolean;
  label?: string;
  maxChips?: number;
  className?: string;
  ariaLabel?: string;
}

const ChipsInput = ({
  value = [],
  onChange,
  placeholder,
  labels,
  disabled = false,
  label,
  maxChips,
  className,
  ariaLabel,
}: ChipsInputProps) => {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const removeText = labels?.remove ?? 'Remove';
  const placeholderText =
    placeholder ?? labels?.placeholder ?? 'Type and press Enter...';

  const addChips = useCallback(
    (raw: string) => {
      const parts = String(raw)
        .split(SPLIT_REGEX)
        .map((s) => s.trim())
        .filter(Boolean);
      if (parts.length === 0) return;
      const existing = new Set(value);
      const additions: string[] = [];
      for (const p of parts) {
        if (!existing.has(p)) {
          existing.add(p);
          additions.push(p);
        }
        if (maxChips && existing.size >= maxChips) break;
      }
      if (additions.length) onChange?.([...value, ...additions]);
    },
    [value, onChange, maxChips],
  );

  const removeChipAt = useCallback(
    (index: number) => {
      onChange?.(value.filter((_, i) => i !== index));
    },
    [value, onChange],
  );

  const commitCurrent = useCallback(() => {
    const trimmed = input.trim();
    if (trimmed) {
      addChips(trimmed);
      setInput('');
    }
  }, [input, addChips]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' || e.key === 'Tab' || e.key === ',') {
        if (input.trim()) {
          e.preventDefault();
          commitCurrent();
        }
        return;
      }
      if (e.key === 'Backspace' && input === '' && value.length > 0) {
        e.preventDefault();
        removeChipAt(value.length - 1);
      }
    },
    [input, value.length, commitCurrent, removeChipAt],
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLInputElement>) => {
      const pasted = e.clipboardData.getData('text');
      if (!pasted) return;
      if (SPLIT_REGEX.test(pasted)) {
        e.preventDefault();
        addChips(pasted);
        setInput('');
      }
    },
    [addChips],
  );

  const handleContainerClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      if (
        target === containerRef.current ||
        target.dataset.chipsArea === 'true'
      ) {
        inputRef.current?.focus();
      }
    },
    [],
  );

  const atLimit = useMemo(
    () => Boolean(maxChips && value.length >= maxChips),
    [maxChips, value.length],
  );

  return (
    <div className={label ? 'flex flex-col gap-1.5' : ''}>
      {label && (
        <label className="text-xs font-medium text-foreground">{label}</label>
      )}
      <div
        ref={containerRef}
        data-chips-area="true"
        onClick={handleContainerClick}
        className={cn(
          'w-full min-h-9 px-2 py-1.5 rounded-xl',
          'bg-input border border-transparent',
          'transition-[border-color,box-shadow] duration-200',
          'focus-within:border-primary',
          'focus-within:[box-shadow:var(--glow-primary)]',
          'hover:border-primary/50',
          disabled && 'opacity-60 cursor-not-allowed',
          'flex flex-wrap items-center gap-1.5',
          className,
        )}
      >
        {value.map((chip, i) => (
          <span
            key={`${chip}-${i}`}
            className="inline-flex items-center gap-1 h-6 pl-2 pr-1 rounded-md bg-accent text-xs font-medium text-foreground select-none"
          >
            <span className="truncate max-w-[200px]">{chip}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeChipAt(i);
              }}
              disabled={disabled}
              aria-label={`${removeText} ${chip}`}
              className="w-4 h-4 flex items-center justify-center rounded hover:bg-destructive/20 hover:text-destructive text-muted-foreground transition-colors"
            >
              <X size={10} aria-hidden="true" />
            </button>
          </span>
        ))}

        {!atLimit && (
          <input
            ref={inputRef}
            data-chips-area="true"
            type="text"
            value={input}
            disabled={disabled}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onBlur={commitCurrent}
            placeholder={value.length === 0 ? placeholderText : ''}
            aria-label={ariaLabel || label}
            className="flex-1 min-w-[100px] bg-transparent border-none focus:outline-none text-sm text-foreground placeholder:text-muted-foreground"
          />
        )}
      </div>

      {maxChips && (
        <div className="text-xs text-muted-foreground tabular-nums self-end mt-0.5">
          {value.length} / {maxChips}
        </div>
      )}
    </div>
  );
};

export { ChipsInput };
export default ChipsInput;
