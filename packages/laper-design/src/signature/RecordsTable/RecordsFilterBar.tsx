/**
 * [INPUT]: cn from ../../utils, toneColor from ./recordsModel, RecordsFilterBarProps from ./types
 * [OUTPUT]: RecordsFilterBar single-select filter chip bar
 * [POS]: packages/laper-design/src/signature/RecordsTable/RecordsFilterBar.tsx
 * [PROTOCOL]: Update this header on change.
 */

import { cn } from '../../utils';
import { toneColor } from './recordsModel';
import type { RecordsFilterBarProps } from './types';

export const RecordsFilterBar = ({
  filters,
  value,
  onChange,
  className,
  ariaLabel,
}: RecordsFilterBarProps) => (
  <div role="toolbar" aria-label={ariaLabel} className={cn('flex flex-wrap items-center gap-1', className)}>
    {filters.map((filter) => {
      const active = filter.id === value;
      const tinted = Boolean(filter.tone || filter.color);
      return (
        <button
          key={filter.id}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(filter.id)}
          className={cn(
            'flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium transition-[background-color,box-shadow,color] duration-200 active:scale-98',
            active
              ? 'bg-card text-foreground shadow-xs ring-1 ring-hairline'
              : 'text-muted-foreground hover:bg-hover hover:text-foreground',
          )}
        >
          {tinted && (
            <span
              aria-hidden
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: toneColor(filter.tone, filter.color) }}
            />
          )}
          {filter.label}
          {filter.count !== undefined && (
            <span
              className={cn(
                'rounded-sm px-1 text-xs tabular-nums transition-colors duration-200',
                active ? 'bg-muted text-muted-foreground' : 'text-rail-glyph',
              )}
            >
              {filter.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);
