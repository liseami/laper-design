/**
 * [INPUT]: React memo, lucide-react ChevronRight, cn from ../../utils, RecordsGroup from ./types
 * [OUTPUT]: RecordsGroupRow collapsible group header row
 * [POS]: packages/laper-design/src/signature/RecordsTable/RecordsGroupRow.tsx
 * [PROTOCOL]: Update this header on change.
 */

import { memo } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '../../utils';
import type { RecordsGroup } from './types';

interface RecordsGroupRowProps {
  group: RecordsGroup;
  colSpan: number;
  isCollapsed: boolean;
  onToggle: () => void;
  onClick?: (group: RecordsGroup) => void;
}

export const RecordsGroupRow = memo(
  ({ group, colSpan, isCollapsed, onToggle, onClick }: RecordsGroupRowProps) => (
    <tr className="records-table-group cursor-pointer" onClick={onToggle} aria-expanded={!isCollapsed}>
      <td
        colSpan={colSpan}
        className="h-9 border-l-2 border-l-primary/50 bg-muted/50 px-3 transition-colors duration-150"
        style={group.color ? { borderLeftColor: group.color } : undefined}
      >
        <div className="flex items-center gap-2">
          <ChevronRight
            size={14}
            className={cn('text-muted-foreground transition-transform duration-200', !isCollapsed && 'rotate-90')}
          />
          <button
            type="button"
            className="cursor-pointer rounded-md text-base font-medium text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            onClick={(event) => {
              event.stopPropagation();
              onClick?.(group);
            }}
          >
            {group.name}
          </button>
          <span className="text-base tabular-nums text-muted-foreground">({group.count})</span>
        </div>
      </td>
    </tr>
  ),
);
RecordsGroupRow.displayName = 'RecordsGroupRow';
