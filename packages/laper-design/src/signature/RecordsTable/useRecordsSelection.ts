/**
 * [INPUT]: React useCallback/useMemo/useRef
 * [OUTPUT]: useRecordsSelection controlled row selection state machine (toggle, shift-range, toggleAll, clear)
 * [POS]: packages/laper-design/src/signature/RecordsTable/useRecordsSelection.ts
 * [PROTOCOL]: Update this header on change.
 */

import { useCallback, useMemo, useRef } from 'react';

const EMPTY: ReadonlySet<string> = new Set();

export type RecordsSelectAllState = 'none' | 'some' | 'all';

export interface RecordsSelection {
  enabled: boolean;
  selected: ReadonlySet<string>;
  allState: RecordsSelectAllState;
  toggle: (id: string, range?: boolean) => void;
  toggleAll: () => void;
  clear: () => void;
}

export function useRecordsSelection(
  orderedIds: readonly string[],
  selectedIds: ReadonlySet<string> | undefined,
  onChange: ((next: ReadonlySet<string>) => void) | undefined,
): RecordsSelection {
  const selected = selectedIds ?? EMPTY;
  const anchorRef = useRef<string | null>(null);

  const allState = useMemo<RecordsSelectAllState>(() => {
    if (orderedIds.length === 0) return 'none';
    let hits = 0;
    orderedIds.forEach((id) => {
      if (selected.has(id)) hits += 1;
    });
    if (hits === 0) return 'none';
    return hits === orderedIds.length ? 'all' : 'some';
  }, [orderedIds, selected]);

  const toggle = useCallback(
    (id: string, range = false) => {
      if (!onChange) return;
      const next = new Set(selected);
      const anchor = anchorRef.current;
      const from = anchor ? orderedIds.indexOf(anchor) : -1;
      const to = orderedIds.indexOf(id);
      if (range && anchor && from !== -1 && to !== -1) {
        const on = selected.has(anchor);
        const [lo, hi] = from < to ? [from, to] : [to, from];
        for (let i = lo; i <= hi; i += 1) {
          const itemId = orderedIds[i]!;
          if (on) next.add(itemId);
          else next.delete(itemId);
        }
      } else if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      anchorRef.current = id;
      onChange(next);
    },
    [onChange, orderedIds, selected],
  );

  const toggleAll = useCallback(() => {
    if (!onChange) return;
    const next = new Set(selected);
    if (allState === 'all') orderedIds.forEach((id) => next.delete(id));
    else orderedIds.forEach((id) => next.add(id));
    onChange(next);
  }, [allState, onChange, orderedIds, selected]);

  const clear = useCallback(() => {
    anchorRef.current = null;
    onChange?.(new Set());
  }, [onChange]);

  return { enabled: Boolean(onChange), selected, allState, toggle, toggleAll, clear };
}
