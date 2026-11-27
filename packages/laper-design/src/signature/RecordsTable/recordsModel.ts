/**
 * [INPUT]: @tanstack/react-table types and ./types
 * [OUTPUT]: Pure table model helpers (toTableColumns, toSortingState, fromSortingState, initialSorting, filterBySearch, buildGroups, splitByQuery, defaultRowId, editInitialValue, toneColor, UNGROUPED_ID)
 * [POS]: packages/laper-design/src/signature/RecordsTable/recordsModel.ts
 * [PROTOCOL]: Update this header on change.
 */

import type { ColumnDef, Row as TanRow, SortingState } from '@tanstack/react-table';
import type {
  RecordsColumn,
  RecordsGroup,
  RecordsGroupBy,
  RecordsSorting,
  RecordsSortDirection,
  RecordsTone,
} from './types';

export const UNGROUPED_ID = '__ungrouped__';

export interface RecordsColumnDefMeta<Row = unknown> {
  align?: RecordsColumn<Row>['align'];
  width?: RecordsColumn<Row>['width'];
  customRender: boolean;
  source: RecordsColumn<Row>;
}

function readRowField(row: unknown, key: string): unknown {
  if (row && typeof row === 'object') {
    return (row as Record<string, unknown>)[key];
  }
  return undefined;
}

export function toTableColumns<Row>(columns: RecordsColumn<Row>[]): ColumnDef<Row, unknown>[] {
  return columns.map((col) => {
    const def: ColumnDef<Row, unknown> = {
      id: col.key,
      accessorFn: (row) => readRowField(row, col.key),
      header: () => col.label,
      enableSorting: Boolean(col.sortable || col.type === 'number'),
      meta: {
        align: col.align,
        width: col.width,
        customRender: Boolean(col.render),
        source: col,
      } satisfies RecordsColumnDefMeta<Row>,
    };

    if (col.sortAccessor) {
      const accessor = col.sortAccessor;
      def.sortingFn = (rowA: TanRow<Row>, rowB: TanRow<Row>) => {
        const a = accessor(rowA.original);
        const b = accessor(rowB.original);
        if (typeof a === 'number' || typeof b === 'number') {
          return Number(a ?? 0) - Number(b ?? 0);
        }
        return String(a ?? '').localeCompare(String(b ?? ''));
      };
    } else {
      def.sortingFn = col.type === 'number' ? 'basic' : 'alphanumeric';
    }

    return def;
  });
}

export function toSortingState(sorting: RecordsSorting | null | undefined): SortingState {
  return sorting ? [{ id: sorting.key, desc: sorting.direction === 'desc' }] : [];
}

export function fromSortingState(state: SortingState): RecordsSorting | null {
  const head = state[0];
  return head ? { key: head.id, direction: head.desc ? 'desc' : 'asc' } : null;
}

export function initialSorting<Row>(
  columns: RecordsColumn<Row>[],
  key?: string,
  direction: RecordsSortDirection = 'desc',
): SortingState {
  if (key) return [{ id: key, desc: direction === 'desc' }];
  const first = columns.find((c) => c.sortable || c.type === 'number');
  return first ? [{ id: first.key, desc: true }] : [];
}

function columnText<Row>(col: RecordsColumn<Row>, row: Row): string {
  if (col.searchAccessor) return col.searchAccessor(row) ?? '';
  const value = readRowField(row, col.key);
  return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
}

export function filterBySearch<Row>(data: Row[], columns: RecordsColumn<Row>[], query: string): Row[] {
  const q = query.trim().toLocaleLowerCase();
  if (!q) return data;
  return data.filter((row) => columns.some((col) => columnText(col, row).toLocaleLowerCase().includes(q)));
}

export interface BuiltGroup<T> extends Omit<RecordsGroup, 'items'> {
  items: T[];
  count: number;
}

export function buildGroups<T extends { original: unknown }>(
  rows: T[],
  groupBy: RecordsGroupBy,
): BuiltGroup<T>[] {
  const map = new Map<string, BuiltGroup<T>>();
  groupBy.groups.forEach((g) => map.set(g.id, { ...g, items: [], count: 0 }));
  map.set(UNGROUPED_ID, {
    id: UNGROUPED_ID,
    name: groupBy.ungroupedLabel ?? 'Ungrouped',
    items: [],
    count: 0,
  });
  rows.forEach((row) => {
    const rawGid = readRowField(row.original, groupBy.key);
    const gid = typeof rawGid === 'string' ? rawGid : undefined;
    const bucket = (gid ? map.get(gid) : undefined) ?? map.get(UNGROUPED_ID)!;
    bucket.items.push(row);
  });
  return Array.from(map.values())
    .filter((g) => g.items.length > 0)
    .map((g) => ({ ...g, count: g.items.length }));
}

export interface TextSlice {
  text: string;
  hit: boolean;
}

export function splitByQuery(text: string, query: string): TextSlice[] {
  const q = query.trim().toLocaleLowerCase();
  if (!q) return [{ text, hit: false }];
  const lower = text.toLocaleLowerCase();
  const slices: TextSlice[] = [];
  let cursor = 0;
  let at = lower.indexOf(q, cursor);
  while (at !== -1) {
    if (at > cursor) slices.push({ text: text.slice(cursor, at), hit: false });
    slices.push({ text: text.slice(at, at + q.length), hit: true });
    cursor = at + q.length;
    at = lower.indexOf(q, cursor);
  }
  if (cursor < text.length) slices.push({ text: text.slice(cursor), hit: false });
  return slices;
}

export function defaultRowId(row: unknown, index: number): string {
  const id = readRowField(row, 'id');
  return id === undefined || id === null ? String(index) : String(id);
}

export function editInitialValue<Row>(col: RecordsColumn<Row>, row: Row): string {
  if (col.meta?.editValue) return col.meta.editValue(row);
  const value = readRowField(row, col.key);
  return value === undefined || value === null ? '' : String(value);
}

const TONE_VAR: Record<RecordsTone, string> = {
  neutral: 'var(--muted-foreground)',
  primary: 'var(--primary)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  destructive: 'var(--destructive)',
};

export function toneColor(tone: RecordsTone = 'neutral', color?: string): string {
  return color || TONE_VAR[tone];
}
