/**
 * [INPUT]: @tanstack/react-table, LaperScrollArea from ../../primitives, DUR from ../../motion, cn from ../../utils, co-located RecordsTable modules
 * [OUTPUT]: RecordsTable full-featured data table (sorting, collapsible groups, infinite scroll, selection bar, search highlight, keyboard grid navigation, inline cell edit)
 * [POS]: packages/laper-design/src/signature/RecordsTable/RecordsTable.tsx
 * [PROTOCOL]: Update this header on change.
 */

import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table';
import type { Cell, Row as TanRow, SortingState, Updater } from '@tanstack/react-table';
import { LaperScrollArea } from '../../primitives';
import { DUR } from '../../motion';
import { cn } from '../../utils';
import { GridTable, TableBody, TableCell, TableHead, TableHeader, TableRow } from './primitives';
import { RecordsCellEditor, RecordsHighlight, RecordsSelectMark } from './RecordsCells';
import { RecordsGroupRow } from './RecordsGroupRow';
import { RecordsFooter, RecordsSelectionBarHost, RecordsSkeletonRows } from './RecordsChrome';
import { RecordsSearchContext } from './recordsSearchContext';
import {
  buildGroups,
  defaultRowId,
  editInitialValue,
  filterBySearch,
  fromSortingState,
  initialSorting,
  toSortingState,
  toTableColumns,
  type RecordsColumnDefMeta,
} from './recordsModel';
import { useRecordsSelection } from './useRecordsSelection';
import { cellKey, useRecordsGrid } from './useRecordsGrid';
import type { RecordsTableLabels, RecordsTableProps } from './types';

const REACH_END_PX = 160;
const MARK_COL_WIDTH = 40;
const ROW_STAGGER_S = DUR.xfast / 4;
const STAGGER_CAP = 12;
const NO_LABELS: RecordsTableLabels = {};

const cellContent = <Row,>(meta: RecordsColumnDefMeta<Row>, cell: Cell<Row, unknown>) => {
  const value = cell.getValue();
  if (meta.source.render) return meta.source.render(value, cell.row.original);
  if (typeof value === 'string' || typeof value === 'number') {
    return (
      <span className="block truncate">
        <RecordsHighlight text={String(value)} />
      </span>
    );
  }
  return value as React.ReactNode;
};

function RecordsTableInner<Row = Record<string, unknown>>({
  columns = [],
  data = [],
  toolbar,
  filterBar,
  className,
  rowHeight,
  emptyText,
  labels = NO_LABELS,
  defaultSortKey,
  defaultSortDirection = 'desc',
  sorting: sortingProp,
  onSortingChange,
  groupBy,
  onRowClick,
  onReachEnd,
  hasMore = false,
  isLoadingInitial = false,
  isLoadingMore = false,
  getRowId = defaultRowId,
  selectedIds,
  onSelectedIdsChange,
  renderSelectionBar,
  searchValue = '',
  onCellEdit,
}: RecordsTableProps<Row>) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const tableColumns = useMemo(() => toTableColumns(columns), [columns]);
  const visibleData = useMemo(() => filterBySearch(data, columns, searchValue), [data, columns, searchValue]);

  const controlled = sortingProp !== undefined;
  const [innerSorting, setInnerSorting] = useState<SortingState>(() =>
    initialSorting(columns, defaultSortKey, defaultSortDirection),
  );
  const sortingState = useMemo(
    () => (controlled ? toSortingState(sortingProp) : innerSorting),
    [controlled, sortingProp, innerSorting],
  );
  const handleSortingChange = useCallback(
    (updater: Updater<SortingState>) => {
      const next = typeof updater === 'function' ? updater(sortingState) : updater;
      if (!controlled) setInnerSorting(next);
      onSortingChange?.(fromSortingState(next));
    },
    [controlled, onSortingChange, sortingState],
  );

  const table = useReactTable({
    data: visibleData,
    columns: tableColumns,
    state: { sorting: sortingState },
    onSortingChange: handleSortingChange,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getRowId: (row, index) => getRowId(row, index),
    enableSortingRemoval: !controlled,
  });
  const sortedRows = table.getRowModel().rows;

  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const groups = useMemo(() => (groupBy ? buildGroups(sortedRows, groupBy) : null), [sortedRows, groupBy]);
  const allRows = useMemo(() => (groups ? groups.flatMap((g) => g.items) : sortedRows), [groups, sortedRows]);
  const flatRows = useMemo(
    () => (groups ? groups.flatMap((g) => (collapsed.has(g.id) ? [] : g.items)) : sortedRows),
    [groups, collapsed, sortedRows],
  );
  const allIds = useMemo(() => allRows.map((r) => r.id), [allRows]);
  const toggleGroup = useCallback((groupId: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  }, []);

  const selection = useRecordsSelection(allIds, selectedIds, onSelectedIdsChange);
  const isEditable = useCallback(
    (col: number) => Boolean(onCellEdit && columns[col]?.meta?.editable),
    [columns, onCellEdit],
  );
  const grid = useRecordsGrid({
    rowCount: flatRows.length,
    colCount: columns.length,
    containerRef: bodyRef,
    isEditable,
    onActivate: (rowIndex) => {
      const row = flatRows[rowIndex];
      if (row) onRowClick?.(row.original);
    },
    onToggleSelect: selection.enabled
      ? (rowIndex, range) => {
          const row = flatRows[rowIndex];
          if (row) selection.toggle(row.id, range);
        }
      : undefined,
    onCommit: ({ row: rowIndex, col: colIndex }, value) => {
      const row = flatRows[rowIndex];
      const col = columns[colIndex];
      if (!row || !col || !onCellEdit) return;
      if (value !== editInitialValue(col, row.original)) onCellEdit(row.id, col.key, value);
    },
  });
  const activeCol = grid.hasFocus ? grid.focus?.col : undefined;
  const [hoverCol, setHoverCol] = useState<string | null>(null);

  const [scrolled, setScrolled] = useState(false);
  const handleScroll = useCallback(
    (instance: { elements?: () => { viewport?: HTMLElement } }) => {
      const viewport = instance?.elements?.().viewport;
      if (!viewport) return;
      setScrolled(viewport.scrollTop > 0);
      if (!hasMore || isLoadingMore || !onReachEnd) return;
      if (viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight <= REACH_END_PX) onReachEnd();
    },
    [hasMore, isLoadingMore, onReachEnd],
  );

  const handleRowClick = (event: React.MouseEvent, row: TanRow<Row>) => {
    if (selection.enabled && (event.shiftKey || event.metaKey || event.ctrlKey)) {
      selection.toggle(row.id, event.shiftKey);
      return;
    }
    onRowClick?.(row.original);
  };

  const renderRow = (row: TanRow<Row>, rowIndex: number, isLast: boolean) => {
    const isSelected = selection.selected.has(row.id);
    return (
      <TableRow
        key={row.id}
        className={cn(
          'records-table-row',
          onRowClick && 'cursor-pointer',
          isSelected && 'is-selected',
          isLast && 'is-last',
        )}
        style={{ '--records-row-delay': `${Math.min(rowIndex, STAGGER_CAP) * ROW_STAGGER_S}s` } as React.CSSProperties}
        onMouseDown={(event) => {
          if (selection.enabled && event.shiftKey) event.preventDefault();
        }}
        onClick={(event) => handleRowClick(event, row)}
      >
        {selection.enabled && (
          <TableCell align="center" className={cn('px-0', rowHeight)}>
            <span className="flex justify-center">
              <RecordsSelectMark
                selected={isSelected}
                index={rowIndex}
                label={labels.selectRow ?? 'Select row'}
                onToggle={(range) => selection.toggle(row.id, range)}
              />
            </span>
          </TableCell>
        )}
        {row.getVisibleCells().map((cell, colIndex) => {
          const meta = cell.column.columnDef.meta as RecordsColumnDefMeta<Row>;
          const at = { row: rowIndex, col: colIndex };
          const isEditing = grid.editing?.row === rowIndex && grid.editing?.col === colIndex;
          const isFocused = grid.hasFocus && grid.focus?.row === rowIndex && grid.focus?.col === colIndex;
          return (
            <TableCell
              key={cell.id}
              align={meta.align}
              data-cell={cellKey(rowIndex, colIndex)}
              className={cn(
                rowHeight,
                hoverCol === cell.column.id && 'is-col-hover',
                activeCol === colIndex && 'is-col-active',
                isFocused && 'is-cell-focus',
                isEditing && 'is-cell-editing',
              )}
              onMouseDown={() => grid.setFocus(at)}
              onDoubleClick={() => grid.startEdit(at)}
            >
              {isEditing ? (
                <RecordsCellEditor
                  initialValue={editInitialValue(meta.source, row.original)}
                  ariaLabel={typeof meta.source.label === 'string' ? meta.source.label : undefined}
                  onCommit={grid.commitEdit}
                  onCancel={grid.cancelEdit}
                />
              ) : (
                cellContent(meta, cell)
              )}
            </TableCell>
          );
        })}
      </TableRow>
    );
  };

  const renderBody = () => {
    if (!groups) return flatRows.map((row, i) => renderRow(row, i, i === flatRows.length - 1));
    let cursor = 0;
    return groups.map((group, groupIndex) => {
      const isCollapsed = collapsed.has(group.id);
      const isLastGroup = groupIndex === groups.length - 1;
      const start = cursor;
      if (!isCollapsed) cursor += group.items.length;
      return (
        <React.Fragment key={group.id}>
          <RecordsGroupRow
            group={group}
            colSpan={columns.length + (selection.enabled ? 1 : 0)}
            isCollapsed={isCollapsed}
            onToggle={() => toggleGroup(group.id)}
            onClick={groupBy?.onGroupClick}
          />
          {!isCollapsed &&
            group.items.map((row, i) =>
              renderRow(row, start + i, isLastGroup && i === group.items.length - 1),
            )}
        </React.Fragment>
      );
    });
  };

  const headerRows = table.getHeaderGroups().map((hg) => (
    <TableRow key={hg.id}>
      {selection.enabled && (
        <th className="records-table-th h-8 p-0 align-middle">
          <span className="flex justify-center">
            <RecordsSelectMark
              selected={selection.allState === 'all'}
              mixed={selection.allState === 'some'}
              label={labels.selectAll ?? 'Select all'}
              onToggle={selection.toggleAll}
            />
          </span>
        </th>
      )}
      {hg.headers.map((header, colIndex) => {
        const meta = header.column.columnDef.meta as RecordsColumnDefMeta<Row>;
        const direction = header.column.getIsSorted();
        return (
          <TableHead
            key={header.id}
            align={meta.align}
            sortable={!isLoadingInitial && header.column.getCanSort()}
            sortDirection={direction || null}
            onSort={() => header.column.toggleSorting()}
            className={cn(hoverCol === header.column.id && 'is-col-hover', activeCol === colIndex && 'is-col-active')}
            onMouseEnter={() => setHoverCol(header.column.id)}
            onMouseLeave={() => setHoverCol(null)}
          >
            {flexRender(header.column.columnDef.header, header.getContext())}
          </TableHead>
        );
      })}
    </TableRow>
  ));

  const colgroup = (
    <colgroup>
      {selection.enabled && <col style={{ width: MARK_COL_WIDTH }} />}
      {columns.map((col, i) => (
        <col key={col.key || i} style={{ width: col.width }} />
      ))}
    </colgroup>
  );

  const showSkeleton = isLoadingInitial && data.length === 0;
  const emptyNode =
    data.length === 0
      ? (emptyText ?? labels.empty ?? 'No records')
      : visibleData.length === 0
        ? (labels.noMatches ?? emptyText ?? labels.empty ?? 'No matching records')
        : null;
  const selectedCount = selection.selected.size;

  return (
    <RecordsSearchContext.Provider value={searchValue}>
      <div
        className={cn(
          'records-table-root flex h-full min-h-0 flex-col bg-background',
          scrolled && 'is-scrolled',
          selectedCount > 0 && 'is-selecting',
          className,
        )}
      >
        {toolbar && (
          <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-hairline px-4">
            {toolbar}
          </div>
        )}
        {filterBar && <div className="shrink-0 border-b border-hairline px-4 py-1.5">{filterBar}</div>}

        <div
          ref={bodyRef}
          tabIndex={0}
          className="records-table-body relative flex min-h-0 flex-1 flex-col outline-none"
          onKeyDown={grid.onKeyDown}
          onFocus={grid.onFocus}
          onBlur={grid.onBlur}
        >
          {!showSkeleton && emptyNode !== null ? (
            <div className="flex flex-1 items-center justify-center text-base text-muted-foreground">{emptyNode}</div>
          ) : (
            <LaperScrollArea className="min-h-0 flex-1" onScroll={showSkeleton ? undefined : handleScroll}>
              <GridTable>
                {colgroup}
                <TableHeader>{headerRows}</TableHeader>
                <TableBody>
                  {showSkeleton ? (
                    <RecordsSkeletonRows columns={columns} rowHeight={rowHeight} withMark={selection.enabled} />
                  ) : (
                    renderBody()
                  )}
                </TableBody>
              </GridTable>
              {isLoadingMore && (
                <div className="flex h-10 items-center justify-center text-sm text-muted-foreground">
                  {labels.loadingMore ?? 'Loading more...'}
                </div>
              )}
            </LaperScrollArea>
          )}

          {renderSelectionBar && (
            <RecordsSelectionBarHost open={selectedCount > 0}>
              {selectedCount > 0 && renderSelectionBar({ selectedIds: selection.selected, clear: selection.clear })}
            </RecordsSelectionBarHost>
          )}
        </div>

        {(labels.rowCount || labels.hint) && (
          <RecordsFooter count={visibleData.length} selectedCount={selectedCount} labels={labels} />
        )}
      </div>
    </RecordsSearchContext.Provider>
  );
}

export const RecordsTable = memo(RecordsTableInner) as unknown as (<Row = Record<string, unknown>>(
  props: RecordsTableProps<Row>,
) => React.ReactElement) & { displayName?: string };
RecordsTable.displayName = 'RecordsTable';

export default RecordsTable;
