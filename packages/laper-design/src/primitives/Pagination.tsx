/**
 * [INPUT]: React, lucide-react chevrons, DropdownSelect from ./dropdown-select, DropdownMenuItem from ./dropdown-menu
 * [OUTPUT]: Compound Pagination component (Root, Info, PageSize, Controls, Separator) and prop/label types
 * [POS]: packages/laper-design/src/primitives/Pagination.tsx — controlled connected-group pagination for tables and directories
 * [PROTOCOL]: Update this header on change.
 */

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { DropdownSelect } from './dropdown-select';
import { DropdownMenuItem } from './dropdown-menu';

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

export interface PaginationLabels {
  showing: string | ((range: string, total: number) => string);
  perPage: string;
  navigation: string;
  firstPage: string;
  previousPage: string;
  nextPage: string;
  lastPage: string;
  pageNumber: string;
}

interface ResolvedPaginationLabels {
  showing: string;
  perPage: string;
  navigation: string;
  firstPage: string;
  previousPage: string;
  nextPage: string;
  lastPage: string;
  pageNumber: string;
}

interface PaginationContextValue {
  page: number;
  perPage?: number;
  totalCount: number;
  maxPage: number;
  pageShowingRange: string;
  setPage?: (page: number) => void;
  getPageHref?: (page: number) => string;
  editingPage: number | string;
  setEditingPage: (page: number | string) => void;
  labels: ResolvedPaginationLabels;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const PaginationContext = createContext<PaginationContextValue | null>(null);

function usePaginationContext(): PaginationContextValue {
  const ctx = useContext(PaginationContext);
  if (!ctx) {
    throw new Error('Pagination.* must be rendered inside <Pagination>');
  }
  return ctx;
}

const CELL_BASE =
  'relative h-8 bg-background text-foreground ring ring-border shadow-xs -ml-px first:ml-0 ' +
  'rounded-none first:rounded-l-lg last:rounded-r-lg ' +
  'focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

interface PagerButtonProps {
  label?: string;
  disabled?: boolean;
  href?: string;
  onClick?: () => void;
  children?: ReactNode;
}

const PagerButton = ({
  label,
  disabled,
  href,
  onClick,
  children,
}: PagerButtonProps) => {
  const props = {
    'aria-label': label,
    title: label,
    className: `${CELL_BASE} inline-flex min-w-8 cursor-pointer items-center justify-center px-2 transition-colors not-disabled:hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50`,
  };

  if (href && !disabled) {
    return (
      <a
        {...props}
        href={href}
        onClick={(event) => {
          if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          ) {
            return;
          }
          event.preventDefault();
          onClick?.();
        }}
      >
        {children}
      </a>
    );
  }

  return (
    <button {...props} type="button" disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
};

export interface PaginationInfoProps {
  children?: (range: {
    page: number;
    perPage?: number;
    totalCount: number;
    pageShowingRange: string;
  }) => ReactNode;
  className?: string;
}

function PaginationInfo({ children, className = '' }: PaginationInfoProps) {
  const { page, perPage, totalCount, pageShowingRange, labels } =
    usePaginationContext();
  const content = children
    ? children({ page, perPage, totalCount, pageShowingRange })
    : totalCount > 0
      ? labels.showing
      : null;
  return (
    <div
      data-slot="pagination-info"
      aria-live="polite"
      aria-atomic="true"
      className={`text-sm tabular-nums text-muted-foreground ${className}`}
    >
      {content}
    </div>
  );
}

export interface PaginationPageSizeProps {
  value: number;
  onChange?: (size: number) => void;
  options?: number[];
  className?: string;
}

function PaginationPageSize({
  value,
  onChange,
  options = DEFAULT_PAGE_SIZE_OPTIONS,
  className = '',
}: PaginationPageSizeProps) {
  const { labels } = usePaginationContext();
  return (
    <div
      data-slot="pagination-page-size"
      className={`flex items-center gap-2 ${className}`}
    >
      <span className="text-sm text-muted-foreground">{labels.perPage}</span>
      <DropdownSelect value={String(value)} className="!h-8 w-20">
        {options.map((size) => (
          <DropdownMenuItem key={size} onSelect={() => onChange?.(size)}>
            {size}
          </DropdownMenuItem>
        ))}
      </DropdownSelect>
    </div>
  );
}

export interface PaginationControlsProps {
  controls?: 'full' | 'simple';
  className?: string;
}

function PaginationControls({
  controls = 'full',
  className = '',
}: PaginationControlsProps) {
  const {
    page,
    maxPage,
    setPage,
    getPageHref,
    editingPage,
    setEditingPage,
    labels,
  } = usePaginationContext();
  const go = (next: number) => {
    const clamped = clamp(next, 1, maxPage);
    setPage?.(clamped);
    setEditingPage(clamped);
  };
  const commitInput = () => go(Number(editingPage) || page);

  return (
    <nav
      aria-label={labels.navigation}
      className={`inline-flex items-center ${className}`}
      data-slot="pagination-controls"
    >
      {controls === 'full' && (
        <PagerButton
          label={labels.firstPage}
          disabled={page <= 1}
          href={getPageHref?.(1)}
          onClick={() => go(1)}
        >
          <ChevronsLeft size={16} />
        </PagerButton>
      )}
      <PagerButton
        label={labels.previousPage}
        disabled={page <= 1}
        href={getPageHref?.(page - 1)}
        onClick={() => go(page - 1)}
      >
        <ChevronLeft size={16} />
      </PagerButton>
      {controls === 'full' && (
        <input
          type="text"
          inputMode="numeric"
          aria-label={labels.pageNumber}
          value={editingPage}
          onChange={(e) => setEditingPage(e.target.value.replace(/[^\d]/g, ''))}
          onBlur={commitInput}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitInput();
          }}
          autoComplete="off"
          data-1p-ignore
          data-lpignore="true"
          data-form-type="other"
          className={`${CELL_BASE} w-12 px-1 text-center text-sm tabular-nums focus:z-10 focus:outline-none focus:ring-2 focus:ring-primary/40`}
        />
      )}
      <PagerButton
        label={labels.nextPage}
        disabled={page >= maxPage}
        href={getPageHref?.(page + 1)}
        onClick={() => go(page + 1)}
      >
        <ChevronRight size={16} />
      </PagerButton>
      {controls === 'full' && (
        <PagerButton
          label={labels.lastPage}
          disabled={page >= maxPage}
          href={getPageHref?.(maxPage)}
          onClick={() => go(maxPage)}
        >
          <ChevronsRight size={16} />
        </PagerButton>
      )}
    </nav>
  );
}

function PaginationSeparator({ className = '' }: { className?: string }) {
  return (
    <div
      data-slot="pagination-separator"
      aria-hidden
      className={`mx-2 h-6 border-l border-border ${className}`}
    />
  );
}

export interface PaginationProps {
  page?: number;
  perPage?: number;
  totalCount?: number;
  setPage?: (page: number) => void;
  getPageHref?: (page: number) => string;
  labels?: Partial<PaginationLabels>;
  children?: ReactNode;
  className?: string;
}

function PaginationRoot({
  page = 1,
  perPage,
  totalCount = 0,
  setPage,
  getPageHref,
  labels: labelsProp,
  children,
  className = '',
}: PaginationProps) {
  const [editingPage, setEditingPage] = useState<number | string>(page);
  useEffect(() => {
    setEditingPage(page);
  }, [page]);

  const size = perPage || 1;
  const maxPage = Math.max(1, Math.ceil(totalCount / size));
  const pageShowingRange = useMemo(() => {
    if (totalCount <= 0) return '0-0';
    const lower = (page - 1) * size + 1;
    const upper = Math.min(page * size, totalCount);
    return `${lower}-${upper}`;
  }, [page, size, totalCount]);

  const showingLabel =
    typeof labelsProp?.showing === 'function'
      ? labelsProp.showing(pageShowingRange, totalCount)
      : (labelsProp?.showing ??
        `Showing ${pageShowingRange} of ${totalCount}`);

  const labels: ResolvedPaginationLabels = {
    showing: showingLabel,
    perPage: labelsProp?.perPage ?? 'Per page',
    navigation: labelsProp?.navigation ?? 'Pagination',
    firstPage: labelsProp?.firstPage ?? 'First page',
    previousPage: labelsProp?.previousPage ?? 'Previous page',
    nextPage: labelsProp?.nextPage ?? 'Next page',
    lastPage: labelsProp?.lastPage ?? 'Last page',
    pageNumber: labelsProp?.pageNumber ?? 'Page number',
  };

  const value: PaginationContextValue = {
    page,
    perPage,
    totalCount,
    maxPage,
    pageShowingRange,
    setPage,
    getPageHref,
    editingPage,
    setEditingPage,
    labels,
  };

  return (
    <PaginationContext.Provider value={value}>
      <div
        data-slot="pagination"
        className={`flex w-full items-center gap-2 ${className}`}
      >
        {children}
      </div>
    </PaginationContext.Provider>
  );
}

export const Pagination = Object.assign(PaginationRoot, {
  Info: PaginationInfo,
  PageSize: PaginationPageSize,
  Controls: PaginationControls,
  Separator: PaginationSeparator,
});

export default Pagination;
