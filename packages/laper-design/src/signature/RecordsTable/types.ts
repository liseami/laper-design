/**
 * [INPUT]: React types
 * [OUTPUT]: RecordsTable family type contracts (RecordsAlign, RecordsSortDirection, RecordsTone, RecordsSorting, RecordsColumnMeta, RecordsColumn, RecordsGroup, RecordsGroupBy, RecordsTableLabels, RecordsSelectionBarApi, RecordsTableProps, RecordsFilter, RecordsFilterBarProps)
 * [POS]: packages/laper-design/src/signature/RecordsTable/types.ts
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';

export type RecordsAlign = 'left' | 'center' | 'right';
export type RecordsSortDirection = 'asc' | 'desc';

export type RecordsTone = 'neutral' | 'primary' | 'success' | 'warning' | 'destructive';

export interface RecordsSorting {
  key: string;
  direction: RecordsSortDirection;
}

export interface RecordsColumnMeta<Row = Record<string, unknown>> {
  editable?: boolean;
  editValue?: (row: Row) => string;
}

export interface RecordsColumn<Row = Record<string, unknown>> {
  key: string;
  label: React.ReactNode;
  width?: string | number;
  sortable?: boolean;
  type?: string;
  align?: RecordsAlign;
  alwaysVisible?: boolean;
  render?: (value: unknown, row: Row) => React.ReactNode;
  sortAccessor?: (row: Row) => string | number | null | undefined;
  searchAccessor?: (row: Row) => string | null | undefined;
  meta?: RecordsColumnMeta<Row>;
}

export interface RecordsGroup {
  id: string;
  name: string;
  color?: string;
  count?: number;
  items?: unknown[];
}

export interface RecordsGroupBy {
  key: string;
  groups: RecordsGroup[];
  ungroupedLabel?: string;
  onGroupClick?: (group: RecordsGroup) => void;
}

export interface RecordsTableLabels {
  empty?: React.ReactNode;
  noMatches?: React.ReactNode;
  loadingMore?: string;
  selectAll?: string;
  selectRow?: string;
  rowCount?: (count: number) => string;
  selectedCount?: (count: number) => string;
  hint?: string;
}

export interface RecordsSelectionBarApi {
  selectedIds: ReadonlySet<string>;
  clear: () => void;
}

export interface RecordsTableProps<Row = Record<string, unknown>> {
  columns?: RecordsColumn<Row>[];
  data?: Row[];
  toolbar?: React.ReactNode;
  filterBar?: React.ReactNode;
  className?: string;
  rowHeight?: string;
  emptyText?: React.ReactNode;
  labels?: RecordsTableLabels;
  defaultSortKey?: string;
  defaultSortDirection?: RecordsSortDirection;
  sorting?: RecordsSorting | null;
  onSortingChange?: (next: RecordsSorting | null) => void;
  groupBy?: RecordsGroupBy;
  onRowClick?: (row: Row) => void;
  onReachEnd?: () => void;
  hasMore?: boolean;
  isLoadingInitial?: boolean;
  isLoadingMore?: boolean;
  getRowId?: (row: Row, index: number) => string;
  selectedIds?: ReadonlySet<string>;
  onSelectedIdsChange?: (next: ReadonlySet<string>) => void;
  renderSelectionBar?: (api: RecordsSelectionBarApi) => React.ReactNode;
  searchValue?: string;
  onCellEdit?: (rowId: string, columnId: string, value: string) => void;
}

export interface RecordsFilter {
  id: string;
  label: string;
  count?: number;
  tone?: RecordsTone;
  color?: string;
}

export interface RecordsFilterBarProps {
  filters: RecordsFilter[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
  ariaLabel?: string;
}
