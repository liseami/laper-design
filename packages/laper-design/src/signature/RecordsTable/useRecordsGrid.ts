/**
 * [INPUT]: React hooks
 * [OUTPUT]: useRecordsGrid keyboard cell navigation and inline editing state machine, GridCell, RecordsGridOptions, cellKey
 * [POS]: packages/laper-design/src/signature/RecordsTable/useRecordsGrid.ts
 * [PROTOCOL]: Update this header on change.
 */

import { useCallback, useEffect, useState } from 'react';
import type React from 'react';

export interface GridCell {
  row: number;
  col: number;
}

export interface RecordsGridOptions {
  rowCount: number;
  colCount: number;
  containerRef: React.RefObject<HTMLElement | null>;
  isEditable: (col: number) => boolean;
  onActivate: (row: number) => void;
  onToggleSelect?: (row: number, range: boolean) => void;
  onCommit: (cell: GridCell, value: string) => void;
}

export const cellKey = (row: number, col: number) => `${row}:${col}`;

const clamp = (n: number, max: number) => Math.max(0, Math.min(n, max));

export function useRecordsGrid({
  rowCount,
  colCount,
  containerRef,
  isEditable,
  onActivate,
  onToggleSelect,
  onCommit,
}: RecordsGridOptions) {
  const [focus, setFocus] = useState<GridCell | null>(null);
  const [editing, setEditing] = useState<GridCell | null>(null);
  const [hasFocus, setHasFocus] = useState(false);

  const activeFocus = focus && focus.row < rowCount && focus.col < colCount ? focus : null;
  const activeRow = activeFocus?.row;
  const activeCol = activeFocus?.col;

  useEffect(() => {
    if (activeRow === undefined || activeCol === undefined || !hasFocus) return;
    const el = containerRef.current?.querySelector(`[data-cell="${cellKey(activeRow, activeCol)}"]`);
    el?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activeRow, activeCol, hasFocus, containerRef]);

  const refocus = useCallback(() => {
    containerRef.current?.focus({ preventScroll: true });
  }, [containerRef]);

  const startEdit = useCallback(
    (cell: GridCell) => {
      if (!isEditable(cell.col)) return;
      setFocus(cell);
      setEditing(cell);
    },
    [isEditable],
  );

  const commitEdit = useCallback(
    (value: string) => {
      if (editing) onCommit(editing, value);
      setEditing(null);
      refocus();
    },
    [editing, onCommit, refocus],
  );

  const cancelEdit = useCallback(() => {
    setEditing(null);
    refocus();
  }, [refocus]);

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.target !== event.currentTarget) return;
      if (editing || rowCount === 0 || colCount === 0) return;
      const cur = activeFocus ?? { row: 0, col: 0 };
      const move = (row: number, col: number) => {
        event.preventDefault();
        setFocus({ row: clamp(row, rowCount - 1), col: clamp(col, colCount - 1) });
      };
      switch (event.key) {
        case 'ArrowDown':
          return activeFocus ? move(cur.row + 1, cur.col) : move(0, 0);
        case 'ArrowUp':
          return move(cur.row - 1, cur.col);
        case 'ArrowRight':
          return move(cur.row, cur.col + 1);
        case 'ArrowLeft':
          return move(cur.row, cur.col - 1);
        case 'Home':
          return move(cur.row, 0);
        case 'End':
          return move(cur.row, colCount - 1);
        case 'Enter':
        case 'F2':
          if (!activeFocus) return;
          event.preventDefault();
          if (isEditable(cur.col)) setEditing(cur);
          else if (event.key === 'Enter') onActivate(cur.row);
          return;
        case ' ':
          if (!activeFocus || !onToggleSelect) return;
          event.preventDefault();
          onToggleSelect(cur.row, event.shiftKey);
          return;
        case 'Escape':
          setFocus(null);
          return;
        default:
      }
    },
    [activeFocus, colCount, editing, isEditable, onActivate, onToggleSelect, rowCount],
  );

  return {
    focus: activeFocus,
    setFocus,
    editing,
    startEdit,
    commitEdit,
    cancelEdit,
    hasFocus,
    onKeyDown,
    onFocus: () => setHasFocus(true),
    onBlur: (event: React.FocusEvent) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHasFocus(false);
    },
  };
}
