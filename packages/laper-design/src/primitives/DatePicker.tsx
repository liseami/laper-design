/**
 * [INPUT]: React, lucide-react Calendar icon, Popover from ./popover, Calendar from ./Calendar, cn from ../utils
 * [OUTPUT]: DatePicker component and DatePickerProps / DatePickerLabels types (ISO 'YYYY-MM-DD' string value)
 * [POS]: packages/laper-design/src/primitives/DatePicker.tsx — popover calendar date picker with timezone-safe ISO date strings
 * [PROTOCOL]: Update this header on change.
 */

import React, { useState, useMemo, useCallback } from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from './popover';
import { Calendar } from './Calendar';
import { cn } from '../utils';

const pad2 = (n: number) => String(n).padStart(2, '0');
const toISO = (d: Date) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const parseISO = (s?: string): Date | undefined => {
  if (!s || typeof s !== 'string') return undefined;
  const [y, m, d] = s.split('-').map(Number);
  if (!y || !m || !d) return undefined;
  return new Date(y, m - 1, d);
};

export interface DatePickerLabels {
  placeholder?: string;
  today?: string;
  clear?: string;
}

export interface DatePickerProps {
  value?: string;
  onChange?: (isoDate: string) => void;
  placeholder?: string;
  locale?: string;
  labels?: DatePickerLabels;
  disabled?: boolean;
  label?: string;
  ariaLabel?: string;
  className?: string;
}

const DatePicker = ({
  value,
  onChange,
  placeholder,
  locale = 'en-US',
  labels,
  disabled = false,
  label,
  ariaLabel,
  className,
}: DatePickerProps) => {
  const [open, setOpen] = useState(false);

  const selected = useMemo(() => parseISO(value), [value]);
  const placeholderText = placeholder ?? labels?.placeholder ?? 'Pick a date';
  const todayText = labels?.today ?? 'Today';
  const clearText = labels?.clear ?? 'Clear';

  const displayText = useMemo(() => {
    if (!selected) return placeholderText;
    return selected.toLocaleDateString(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  }, [selected, placeholderText, locale]);

  const handleSelect = useCallback(
    (d?: Date) => {
      if (!d) {
        onChange?.('');
        return;
      }
      onChange?.(toISO(d));
      setOpen(false);
    },
    [onChange],
  );

  const handleClear = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      onChange?.('');
    },
    [onChange],
  );

  return (
    <div className={label ? 'flex flex-col gap-1.5' : ''}>
      {label && (
        <label className="text-xs font-medium text-foreground">{label}</label>
      )}
      <Popover open={open} onOpenChange={setOpen} modal={false}>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            aria-label={ariaLabel || label}
            className={cn(
              'h-9 px-3 rounded-xl',
              'bg-background text-foreground border border-border shadow-sm',
              'hover:bg-accent',
              'transition-[background-color,border-color,box-shadow] duration-200',
              'text-sm font-medium',
              'w-full flex items-center justify-between gap-2',
              'focus:outline-none focus-visible:outline-none',
              'focus-visible:border-primary',
              'data-[state=open]:border-primary',
              disabled && 'opacity-50 cursor-not-allowed',
              !selected && 'text-muted-foreground font-normal',
              className,
            )}
          >
            <span className="flex items-center gap-2 min-w-0">
              <CalendarIcon
                size={14}
                className="text-muted-foreground flex-shrink-0"
              />
              <span className="truncate tabular-nums">{displayText}</span>
            </span>
          </button>
        </PopoverTrigger>

        <PopoverContent align="start" sideOffset={6} className="w-auto p-0">
          <Calendar
            mode="single"
            selected={selected}
            onSelect={handleSelect}
            defaultMonth={selected}
            autoFocus
          />
          <div className="flex items-center justify-between px-3 py-2 border-t border-border/60">
            <button
              type="button"
              onClick={() => handleSelect(new Date())}
              className="text-xs font-medium text-primary hover:underline"
            >
              {todayText}
            </button>
            {selected && (
              <button
                type="button"
                onClick={handleClear}
                className="text-xs font-medium text-muted-foreground hover:text-destructive"
              >
                {clearText}
              </button>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export { DatePicker };
export default DatePicker;
