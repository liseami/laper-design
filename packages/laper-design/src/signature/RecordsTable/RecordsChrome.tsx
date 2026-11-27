/**
 * [INPUT]: framer-motion, DUR/EASE from ../../motion, Skeleton from ../../primitives, cn from ../../utils, ./primitives, ./types
 * [OUTPUT]: RecordsSelectionBarHost, RecordsFooter, RecordsSkeletonRows
 * [POS]: packages/laper-design/src/signature/RecordsTable/RecordsChrome.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DUR, EASE } from '../../motion';
import { Skeleton } from '../../primitives';
import { cn } from '../../utils';
import { TableCell, TableRow } from './primitives';
import type { RecordsColumn, RecordsTableLabels } from './types';

const BAR_RISE = { opacity: 0, y: 16 };

export const RecordsSelectionBarHost = ({ open, children }: { open: boolean; children: React.ReactNode }) => (
  <AnimatePresence>
    {open && (
      <motion.div
        key="records-selection-bar"
        className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4"
        initial={BAR_RISE}
        animate={{ opacity: 1, y: 0, transition: { duration: DUR.base, ease: EASE.layoutEase } }}
        exit={{ ...BAR_RISE, transition: { duration: DUR.fast, ease: EASE.out } }}
      >
        <div
          role="toolbar"
          className="pointer-events-auto flex items-center gap-1 rounded-xl bg-card px-2 py-1.5 shadow-lg ring-1 ring-hairline"
        >
          {children}
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);

interface RecordsFooterProps {
  count: number;
  selectedCount: number;
  labels: RecordsTableLabels;
}

export const RecordsFooter = ({ count, selectedCount, labels }: RecordsFooterProps) => (
  <div className="flex h-9 shrink-0 items-center justify-between gap-3 border-t border-hairline px-4 text-sm text-rail-glyph">
    <span className="flex min-w-0 items-center gap-2 tabular-nums">
      {labels.rowCount && <span className="font-medium text-muted-foreground">{labels.rowCount(count)}</span>}
      {selectedCount > 0 && labels.selectedCount && (
        <span className="text-primary">{labels.selectedCount(selectedCount)}</span>
      )}
    </span>
    {labels.hint && <span className="records-table-hint min-w-0 truncate">{labels.hint}</span>}
  </div>
);

const SKELETON_ROWS = Array.from({ length: 8 }, (_, i) => i);

const skeletonCell = <Row,>(col: RecordsColumn<Row>, index: number) => {
  if (index === 0) return <Skeleton className="aspect-video w-28 rounded-md" />;
  if (col.type === 'number') return <Skeleton className="h-4 w-10" />;
  return <Skeleton className={cn('h-4', index % 3 === 0 ? 'w-20' : index % 2 === 0 ? 'w-24' : 'w-32')} />;
};

export const RecordsSkeletonRows = <Row,>({
  columns,
  rowHeight,
  withMark,
}: {
  columns: RecordsColumn<Row>[];
  rowHeight?: string;
  withMark: boolean;
}) => (
  <>
    {SKELETON_ROWS.map((idx) => (
      <TableRow key={`skeleton-${idx}`}>
        {withMark && <TableCell className={rowHeight} />}
        {columns.map((col, colIdx) => (
          <TableCell key={col.key || colIdx} align={col.align} className={rowHeight}>
            {skeletonCell(col, colIdx)}
          </TableCell>
        ))}
      </TableRow>
    ))}
  </>
);
