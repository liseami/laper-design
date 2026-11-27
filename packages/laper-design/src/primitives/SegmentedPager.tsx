/**
 * [INPUT]: React, lucide-react ChevronLeft/ChevronRight
 * [OUTPUT]: SegmentedPager component and SegmentedPagerProps / SegmentedPagerLabels types
 * [POS]: packages/laper-design/src/primitives/SegmentedPager.tsx — compact segmented-track page switcher for panel headers
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const TRACK_CLASS =
  'relative inline-flex h-7 items-center rounded-2xl border border-border bg-sidebar p-0.5';
const SLIDER_SHADOW = {
  boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
};
const ICON_SIZE = 14;

export interface SegmentedPagerLabels {
  navigation?: string;
  previousPage?: string;
  nextPage?: string;
  pageNumber?: string;
}

export interface SegmentedPagerProps {
  value?: number;
  total?: number;
  onChange?: (value: number) => void;
  labels?: SegmentedPagerLabels;
  className?: string;
}

interface ArrowButtonProps {
  label?: string;
  disabled?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const ArrowButton = ({
  label,
  disabled,
  onClick,
  children,
}: ArrowButtonProps) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    disabled={disabled}
    onClick={onClick}
    className="inline-flex h-full w-7 shrink-0 cursor-pointer items-center justify-center rounded-2xl text-muted-foreground opacity-60 transition-opacity not-disabled:hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
  >
    {children}
  </button>
);

export function SegmentedPager({
  value,
  total,
  onChange,
  labels,
  className = '',
}: SegmentedPagerProps) {
  const max = Math.max(1, Number(total) || 1);
  const current = clamp(Number(value) || 1, 1, max);
  const [editing, setEditing] = useState(String(current));

  const navLabel = labels?.navigation ?? 'Pagination';
  const prevLabel = labels?.previousPage ?? 'Previous page';
  const nextLabel = labels?.nextPage ?? 'Next page';
  const pageNumberLabel = labels?.pageNumber ?? 'Page number';

  useEffect(() => {
    setEditing(String(current));
  }, [current]);

  const go = useCallback(
    (next: number | string) => {
      const clamped = clamp(Number(next) || current, 1, max);
      setEditing(String(clamped));
      if (clamped !== current) onChange?.(clamped);
    },
    [current, max, onChange],
  );

  const commitInput = useCallback(
    () => go(Number(editing) || current),
    [go, editing, current],
  );

  return (
    <nav
      aria-label={navLabel}
      className={`${TRACK_CLASS} ${className}`}
      data-slot="segmented-pager"
    >
      <ArrowButton
        label={prevLabel}
        disabled={current <= 1}
        onClick={() => go(current - 1)}
      >
        <ChevronLeft size={ICON_SIZE} />
      </ArrowButton>

      <div
        className="inline-flex h-full items-center gap-0.5 rounded-2xl bg-background pl-1.5 pr-2"
        style={SLIDER_SHADOW}
      >
        <input
          type="text"
          inputMode="numeric"
          aria-label={pageNumberLabel}
          value={editing}
          onChange={(e) => setEditing(e.target.value.replace(/[^\d]/g, ''))}
          onBlur={commitInput}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              commitInput();
              e.currentTarget.blur();
            }
            if (e.key === 'Escape') {
              setEditing(String(current));
              e.currentTarget.blur();
            }
          }}
          onFocus={(e) => e.currentTarget.select()}
          autoComplete="off"
          data-1p-ignore
          data-lpignore="true"
          data-form-type="other"
          style={{ width: `${Math.max(2, String(max).length + 1)}ch` }}
          className="h-full bg-transparent text-center text-sm font-medium tabular-nums text-foreground focus:outline-none"
        />
        <span className="text-sm tabular-nums text-muted-foreground select-none">
          / {max}
        </span>
      </div>

      <ArrowButton
        label={nextLabel}
        disabled={current >= max}
        onClick={() => go(current + 1)}
      >
        <ChevronRight size={ICON_SIZE} />
      </ArrowButton>
    </nav>
  );
}

export default SegmentedPager;
