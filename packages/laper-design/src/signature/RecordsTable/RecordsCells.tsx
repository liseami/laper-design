/**
 * [INPUT]: React hooks, cn from ../../utils, ./recordsModel (splitByQuery, toneColor), ./recordsSearchContext
 * [OUTPUT]: RecordsHighlight, RecordsTag, RecordsDot, RecordsSelectMark, RecordsCellEditor
 * [POS]: packages/laper-design/src/signature/RecordsTable/RecordsCells.tsx
 * [PROTOCOL]: Update this header on change.
 */

import React, { useRef, useState } from 'react';
import { cn } from '../../utils';
import { splitByQuery, toneColor } from './recordsModel';
import { useRecordsSearch } from './recordsSearchContext';
import type { RecordsTone } from './types';

export const RecordsHighlight = ({ text }: { text: string }) => {
  const query = useRecordsSearch();
  if (!query.trim()) return <>{text}</>;
  return (
    <>
      {splitByQuery(text, query).map((slice, i) =>
        slice.hit ? (
          <mark key={i} className="rounded-sm bg-primary/15 text-foreground">
            {slice.text}
          </mark>
        ) : (
          <React.Fragment key={i}>{slice.text}</React.Fragment>
        ),
      )}
    </>
  );
};

export interface RecordsTagProps {
  children: React.ReactNode;
  tone?: RecordsTone;
  color?: string;
  className?: string;
}

export const RecordsTag = ({ children, tone = 'neutral', color, className }: RecordsTagProps) => (
  <span
    className={cn(
      'records-tag inline-flex h-6 max-w-full shrink-0 items-center truncate rounded-lg border px-2 text-sm font-medium',
      className,
    )}
    style={{ '--records-tag-base': toneColor(tone, color) } as React.CSSProperties}
  >
    {children}
  </span>
);

export const RecordsDot = ({
  selected = false,
  mixed = false,
  className,
}: {
  selected?: boolean;
  mixed?: boolean;
  className?: string;
}) => (
  <span
    aria-hidden
    className={cn(
      'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-150',
      selected
        ? 'border-primary bg-primary'
        : mixed
          ? 'border-primary bg-background'
          : 'border-muted-foreground/50 bg-background',
      className,
    )}
  >
    {(selected || mixed) && (
      <span className={cn('h-1.5 w-1.5 rounded-full', selected ? 'bg-white' : 'bg-primary')} />
    )}
  </span>
);

export interface RecordsSelectMarkProps {
  selected: boolean;
  mixed?: boolean;
  index?: number;
  label?: string;
  onToggle: (range: boolean) => void;
}

export const RecordsSelectMark = ({
  selected,
  mixed = false,
  index,
  label,
  onToggle,
}: RecordsSelectMarkProps) => (
  <button
    type="button"
    aria-pressed={mixed ? 'mixed' : selected}
    aria-label={label}
    className="records-table-mark flex h-6 w-6 items-center justify-center rounded-md transition-colors duration-150 hover:bg-hover"
    onMouseDown={(event) => {
      if (event.shiftKey) event.preventDefault();
    }}
    onClick={(event) => {
      event.stopPropagation();
      onToggle(event.shiftKey);
    }}
  >
    {index !== undefined && (
      <span className="records-table-rownum text-xs tabular-nums text-rail-glyph">{index + 1}</span>
    )}
    <RecordsDot
      selected={selected}
      mixed={mixed}
      className={index !== undefined ? 'records-table-dot' : undefined}
    />
  </button>
);

export interface RecordsCellEditorProps {
  initialValue: string;
  ariaLabel?: string;
  onCommit: (value: string) => void;
  onCancel: () => void;
}

export const RecordsCellEditor = ({
  initialValue,
  ariaLabel,
  onCommit,
  onCancel,
}: RecordsCellEditorProps) => {
  const [value, setValue] = useState(initialValue);
  const settledRef = useRef(false);
  const settle = (commit: boolean) => {
    if (settledRef.current) return;
    settledRef.current = true;
    if (commit) onCommit(value);
    else onCancel();
  };
  return (
    <input
      autoFocus
      aria-label={ariaLabel}
      className="records-table-editor"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      onFocus={(event) => event.currentTarget.select()}
      onClick={(event) => event.stopPropagation()}
      onDoubleClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'Enter') {
          event.preventDefault();
          settle(true);
        } else if (event.key === 'Escape') {
          event.preventDefault();
          settle(false);
        }
      }}
      onBlur={() => settle(true)}
    />
  );
};
