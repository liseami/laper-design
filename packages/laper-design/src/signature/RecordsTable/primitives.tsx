/**
 * [INPUT]: React forwardRef, lucide-react ArrowDown, cn from ../../utils, ./types, ./RecordsTable.css
 * [OUTPUT]: GridTable, TableHeader, TableBody, TableRow, TableHead, TableCell primitives and prop types
 * [POS]: packages/laper-design/src/signature/RecordsTable/primitives.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { forwardRef } from 'react';
import { ArrowDown } from 'lucide-react';
import { cn } from '../../utils';
import type { RecordsAlign } from './types';
import './RecordsTable.css';

const ALIGN_TEXT: Record<RecordsAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

const ALIGN_FLEX: Record<RecordsAlign, string> = {
  left: 'justify-start',
  center: 'justify-center',
  right: 'justify-end',
};

export const GridTable = forwardRef<HTMLTableElement, React.TableHTMLAttributes<HTMLTableElement>>(
  ({ className, ...props }, ref) => (
    <table ref={ref} className={cn('records-table w-full text-base', className)} {...props} />
  ),
);
GridTable.displayName = 'GridTable';

export const TableHeader = forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => (
    <thead ref={ref} className={cn('records-table-thead', className)} {...props} />
  ),
);
TableHeader.displayName = 'TableHeader';

export const TableBody = forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => <tbody ref={ref} className={className} {...props} />,
);
TableBody.displayName = 'TableBody';

export const TableRow = forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr ref={ref} className={cn('records-table-tr', className)} {...props} />
  ),
);
TableRow.displayName = 'TableRow';

export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  align?: RecordsAlign;
  sortable?: boolean;
  sortDirection?: 'asc' | 'desc' | null;
  onSort?: () => void;
}

export const TableHead = forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ className, align = 'left', sortable, sortDirection, onSort, children, ...props }, ref) => {
    const label = (
      <span
        className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap"
        title={typeof children === 'string' ? children : undefined}
      >
        {children}
      </span>
    );
    const inner = cn('flex h-8 w-full min-w-0 items-center gap-1 overflow-hidden whitespace-nowrap px-3', ALIGN_FLEX[align]);
    return (
      <th
        ref={ref}
        aria-sort={sortDirection === 'asc' ? 'ascending' : sortDirection === 'desc' ? 'descending' : undefined}
        className={cn(
          'records-table-th h-8 min-w-0 overflow-hidden whitespace-nowrap p-0 align-middle text-sm font-medium text-muted-foreground',
          ALIGN_TEXT[align],
          className,
        )}
        {...props}
      >
        {sortable ? (
          <button type="button" className={cn('records-table-head-button', inner)} onClick={onSort}>
            {label}
            <span className={cn('records-table-sort', sortDirection && 'is-active', sortDirection === 'desc' && 'is-desc')}>
              <ArrowDown size={12} />
            </span>
          </button>
        ) : (
          <span className={inner}>{label}</span>
        )}
      </th>
    );
  },
);
TableHead.displayName = 'TableHead';

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  align?: RecordsAlign;
}

export const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ className, align = 'left', ...props }, ref) => (
    <td
      ref={ref}
      className={cn(
        'records-table-td px-3 align-middle',
        !className?.match(/\bh-\[?\d/) && 'h-12',
        ALIGN_TEXT[align],
        className,
      )}
      {...props}
    />
  ),
);
TableCell.displayName = 'TableCell';
