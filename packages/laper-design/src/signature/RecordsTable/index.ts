/**
 * [INPUT]: RecordsTable family components, primitives, search context, and types
 * [OUTPUT]: Barrel export for RecordsTable family
 * [POS]: packages/laper-design/src/signature/RecordsTable/index.ts
 * [PROTOCOL]: Update this header on change.
 */

export { RecordsTable } from './RecordsTable';
export { RecordsFilterBar } from './RecordsFilterBar';
export { RecordsHighlight, RecordsTag, RecordsDot, type RecordsTagProps } from './RecordsCells';
export {
  GridTable,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  type TableHeadProps,
  type TableCellProps,
} from './primitives';
export { useRecordsSearch } from './recordsSearchContext';
export type {
  RecordsAlign,
  RecordsColumn,
  RecordsColumnMeta,
  RecordsFilter,
  RecordsFilterBarProps,
  RecordsGroup,
  RecordsGroupBy,
  RecordsSelectionBarApi,
  RecordsSorting,
  RecordsSortDirection,
  RecordsTableLabels,
  RecordsTableProps,
  RecordsTone,
} from './types';
