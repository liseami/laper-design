/**
 * [INPUT]: React hooks, lucide-react icons (CheckCircle2, ChevronDown, XCircle), GlideMenu, ShimmerText, InlineLoading from ../../primitives, DUR/EASE_CSS from ../../motion, cn from ../../utils, ./ToolTrace.css
 * [OUTPUT]: ToolTrace collapsible tool-invocation list and types (ToolTraceItem, ToolTraceStatus, ToolTraceStatusLabels, ToolTraceProps)
 * [POS]: packages/laper-design/src/ai/ToolTrace/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { useRef, useState } from 'react';
import { CheckCircle2, ChevronDown, XCircle } from 'lucide-react';
import { GlideMenu, GlideMenuRow } from '../GlideMenu';
import { ShimmerText } from '../ShimmerText';
import { InlineLoading } from '../../primitives';
import { DUR, EASE_CSS } from '../../motion';
import { cn } from '../../utils';
import './ToolTrace.css';

const ROW_STAGGER_S = DUR.xfast;
const MAX_STAGGER_ROWS = 6;
const DEFAULT_COLLAPSE_AFTER = 3;
const LIST_TRANSITION = [
  `grid-template-rows ${DUR.gentle}s ${EASE_CSS.layoutEase}`,
  `opacity ${DUR.base}s ${EASE_CSS.layoutEase}`,
].join(', ');
const CHEVRON_TRANSITION = `transform ${DUR.quick}s ${EASE_CSS.layoutEase}`;

export type ToolTraceStatus = 'running' | 'done' | 'error' | 'stopped';

export interface ToolTraceItem {
  id: string;
  icon: React.ReactNode;
  label: React.ReactNode;
  secondary?: React.ReactNode;
  status: ToolTraceStatus;
}

export type ToolTraceStatusLabels = Partial<Record<ToolTraceStatus, string>>;

const DEFAULT_STATUS_LABELS: Required<ToolTraceStatusLabels> = {
  running: 'Running',
  done: 'Done',
  error: 'Error',
  stopped: 'Stopped',
};

export interface ToolTraceProps {
  items: ToolTraceItem[];
  /** Group header summary displayed when items.length > 1 */
  summaryLabel?: React.ReactNode;
  /** Auto-collapse once settled if row count exceeds this threshold (default: 3) */
  collapseAfter?: number;
  /** Optional accessible labels for each status glyph */
  statusLabels?: ToolTraceStatusLabels;
  className?: string;
}

const StatusGlyph = ({ status, label }: { status: ToolTraceStatus; label?: string }) => {
  if (status === 'running') {
    return (
      <span role="img" aria-label={label} className="inline-flex shrink-0 text-rail-glyph">
        <InlineLoading size={14} />
      </span>
    );
  }
  if (status === 'error') {
    return <XCircle size={14} aria-label={label} className="shrink-0 text-destructive" />;
  }
  return (
    <CheckCircle2
      size={14}
      aria-label={label}
      className={cn('shrink-0', status === 'done' ? 'text-tech-green' : 'text-rail-glyph')}
    />
  );
};

export const ToolTrace = ({
  items,
  summaryLabel,
  collapseAfter = DEFAULT_COLLAPSE_AFTER,
  statusLabels,
  className,
}: ToolTraceProps) => {
  const initialCountRef = useRef(items.length);
  const [manualOpen, setManualOpen] = useState<boolean | null>(null);

  const running = items.some((item) => item.status === 'running');
  const autoOpen = running || items.length <= collapseAfter;
  const open = manualOpen ?? autoOpen;
  const showHeader = items.length > 1;
  const resolvedSummary = summaryLabel ?? `${items.length} tool calls`;

  return (
    <div className={cn('flex w-full flex-col', className)}>
      {showHeader && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setManualOpen((current) => !(current ?? autoOpen))}
          className="-mx-1.5 flex min-h-7 w-fit items-center gap-2 rounded-lg px-1.5 py-1 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-sidebar-selected"
        >
          <span aria-hidden className="flex size-4 shrink-0 items-center justify-center text-rail-glyph">
            <ChevronDown
              size={14}
              style={{ transform: open ? 'rotate(0deg)' : 'rotate(-90deg)', transition: CHEVRON_TRANSITION }}
            />
          </span>
          {running ? (
            <ShimmerText text={resolvedSummary} className="tabular-nums" />
          ) : (
            <span className="tabular-nums">{resolvedSummary}</span>
          )}
        </button>
      )}

      <div
        className="tool-trace-list grid"
        style={{ gridTemplateRows: open ? '1fr' : '0fr', opacity: open ? 1 : 0, transition: LIST_TRANSITION }}
      >
        <div className="-mx-1.5 min-h-0 overflow-hidden">
          <GlideMenu className={cn('flex flex-col gap-0.5', showHeader && 'mt-0.5')} highlightClassName="rounded-lg bg-hover">
            {items.map((item, index) => {
              const delay = index < initialCountRef.current ? Math.min(index, MAX_STAGGER_ROWS) * ROW_STAGGER_S : 0;
              const statusLabel = statusLabels?.[item.status] ?? DEFAULT_STATUS_LABELS[item.status];
              return (
                <GlideMenuRow
                  key={item.id}
                  as="div"
                  className="tool-trace-row flex min-h-7 w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left"
                  style={{ animationDelay: `${delay}s` }}
                >
                  <span aria-hidden className="flex size-4 shrink-0 items-center justify-center text-rail-glyph">
                    {item.icon}
                  </span>
                  <span className="min-w-0 flex-1 break-words text-sm font-medium text-foreground">{item.label}</span>
                  {item.secondary != null && (
                    <span className="max-w-[40%] shrink truncate font-mono text-xs text-rail-glyph">{item.secondary}</span>
                  )}
                  <StatusGlyph status={item.status} label={statusLabel} />
                </GlideMenuRow>
              );
            })}
          </GlideMenu>
        </div>
      </div>
    </div>
  );
};

export default ToolTrace;
