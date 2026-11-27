/**
 * [INPUT]: React, createPortal, framer-motion, lucide-react (ArrowRight, ChevronRight, Search, X), TRANSITION/VARIANTS from ../../motion, LaperScrollArea/KeyboardHint/SkeletonLine from ../../primitives, ./lib
 * [OUTPUT]: CommandPalette, CommandPaletteTrigger, HighlightedText, and all prop/group/item types
 * [POS]: packages/laper-design/src/signature/CommandPalette/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronRight, Search, X } from 'lucide-react';
import { TRANSITION, VARIANTS } from '../../motion';
import { KeyboardHint, LaperScrollArea, SkeletonLine } from '../../primitives';
import { cn } from '../../utils';
import { matchRanges, type HighlightRange } from './lib';

const Z_CLASS = 'z-[10002]';

export interface HighlightedTextProps {
  text: string;
  highlights?: HighlightRange[];
  className?: string;
}

export function HighlightedText({ text, highlights, className = '' }: HighlightedTextProps) {
  if (!highlights || highlights.length === 0) return <span className={className}>{text}</span>;
  const merged: HighlightRange[] = [];
  for (const r of [...highlights].sort((a, b) => a[0] - b[0])) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1] + 1) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  merged.forEach(([s, e], i) => {
    if (s > cursor) parts.push(<span key={`t${i}`}>{text.slice(cursor, s)}</span>);
    parts.push(
      <mark key={`m${i}`} className="rounded-sm bg-primary/20 text-foreground">
        {text.slice(s, e + 1)}
      </mark>,
    );
    cursor = e + 1;
  });
  if (cursor < text.length) parts.push(<span key="tail">{text.slice(cursor)}</span>);
  return <span className={className}>{parts}</span>;
}

export interface CommandPaletteItem {
  key: string;
  title: string;
  description?: React.ReactNode;
  breadcrumbs?: string[];
  icon?: React.ReactNode;
  onSelect: (options: { newTab: boolean }) => void;
}

export interface CommandPaletteGroup {
  key: string;
  label?: React.ReactNode;
  items: CommandPaletteItem[];
}

export interface CommandPaletteLabels {
  placeholder?: string;
  empty?: React.ReactNode;
  close?: string;
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  query: string;
  onQueryChange: (query: string) => void;
  placeholder?: string;
  groups?: CommandPaletteGroup[];
  loading?: boolean;
  emptyText?: React.ReactNode;
  hint?: React.ReactNode;
  footer?: React.ReactNode;
  labels?: CommandPaletteLabels;
}

function CommandPaletteBase({
  open,
  onOpenChange,
  query,
  onQueryChange,
  placeholder,
  groups = [],
  loading = false,
  emptyText,
  hint = null,
  footer,
  labels,
}: CommandPaletteProps) {
  const resolvedPlaceholder = placeholder ?? labels?.placeholder ?? 'Search...';
  const resolvedEmpty = emptyText ?? labels?.empty ?? 'No results';
  const resolvedClose = labels?.close ?? 'Close';

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const [highlighted, setHighlighted] = useState(0);

  useEffect(() => {
    setHighlighted(0);
  }, [flat]);

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-index="${highlighted}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [highlighted]);

  const close = useCallback(() => onOpenChange(false), [onOpenChange]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlighted((i) => (flat.length ? (i + 1) % flat.length : 0));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlighted((i) => (flat.length ? (i - 1 + flat.length) % flat.length : 0));
      return;
    }
    if (e.key === 'Enter') {
      const item = flat[highlighted];
      if (!item) return;
      e.preventDefault();
      item.onSelect({ newTab: e.metaKey || e.ctrlKey });
    }
  };

  const showResults = flat.length > 0 || loading || (query.trim() ? true : Boolean(hint));
  let runningIndex = -1;

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={`fixed inset-0 ${Z_CLASS}`} role="dialog" aria-modal="true">
          <motion.div
            className="absolute inset-0 bg-foreground/40"
            variants={VARIANTS.backdropFade}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={TRANSITION.dialog}
            onClick={close}
          />
          <motion.div
            className="absolute left-1/2 top-1/2 w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-2xl border border-border bg-background shadow-xl"
            variants={VARIANTS.dialogPop}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={TRANSITION.dialog}
            style={{ x: '-50%', y: '-50%' }}
          >
            <div className="flex items-center gap-3 px-4 py-3">
              <Search size={16} className="shrink-0 text-muted-foreground" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={resolvedPlaceholder}
                aria-label={resolvedPlaceholder}
                autoComplete="off"
                spellCheck={false}
                className="flex-1 border-none bg-transparent text-base text-foreground outline-none ring-0 shadow-none focus:outline-none focus:ring-0 focus:border-none focus-visible:outline-none placeholder:text-muted-foreground"
              />
              <button
                type="button"
                onClick={close}
                aria-label={resolvedClose}
                className="rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
              >
                <X size={16} />
              </button>
            </div>

            {showResults && (
              <div className="border-t border-border">
                <LaperScrollArea className="max-h-[60vh]" hideHorizontal>
                  <div ref={listRef} className="px-2 py-2">
                    {loading && flat.length === 0 ? (
                      <div className="space-y-0.5" aria-busy="true">
                        {Array.from({ length: 4 }, (_, i) => (
                          <div key={i} className="flex items-center gap-3 px-2 py-1.5">
                            <SkeletonLine minWidth={35} maxWidth={70} blockHeight={24} className="h-3.5" />
                          </div>
                        ))}
                      </div>
                    ) : flat.length === 0 ? (
                      <div className="p-8 text-center text-sm text-muted-foreground">
                        {query.trim() ? resolvedEmpty : hint}
                      </div>
                    ) : (
                      groups.map((g) => (
                        <div key={g.key} className="mb-2 last:mb-0">
                          {g.label ? (
                            <div className="mb-1 px-2 pt-1 text-xs font-semibold text-muted-foreground">
                              {g.label}
                            </div>
                          ) : null}
                          <div className="space-y-0.5">
                            {g.items.map((item) => {
                              runningIndex += 1;
                              const index = runningIndex;
                              const active = index === highlighted;
                              return (
                                <button
                                  key={item.key}
                                  type="button"
                                  data-index={index}
                                  onMouseEnter={() => setHighlighted(index)}
                                  onClick={(e) => item.onSelect({ newTab: e.metaKey || e.ctrlKey })}
                                  className={cn(
                                    'group flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors',
                                    active && 'bg-muted',
                                  )}
                                >
                                  {item.icon ? (
                                    <span className="flex shrink-0 items-center text-muted-foreground">{item.icon}</span>
                                  ) : null}
                                  <span className="min-w-0 flex-1">
                                    <span className="flex items-center gap-2 truncate">
                                      {(item.breadcrumbs ?? []).map((b, i) => (
                                        <span key={i} className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground">
                                          <HighlightedText text={b} highlights={matchRanges(b, query)} />
                                          <ChevronRight size={12} className="shrink-0" />
                                        </span>
                                      ))}
                                      <HighlightedText
                                        text={item.title}
                                        highlights={matchRanges(item.title, query)}
                                        className="truncate text-base text-foreground"
                                      />
                                      {item.description ? (
                                        <>
                                          <span className="shrink-0 text-muted-foreground">-</span>
                                          <span className="truncate text-sm text-muted-foreground">{item.description}</span>
                                        </>
                                      ) : null}
                                    </span>
                                  </span>
                                  <ArrowRight
                                    size={16}
                                    className={cn(
                                      'shrink-0 text-muted-foreground transition-opacity',
                                      active ? 'opacity-100' : 'opacity-0',
                                    )}
                                  />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </LaperScrollArea>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-border bg-muted/50 px-4 py-2 text-xs text-muted-foreground">
              {footer ?? (
                <>
                  <span className="flex items-center gap-1.5">
                    <KeyboardHint keyName="↑" />
                    <KeyboardHint keyName="↓" />
                  </span>
                  <span className="flex items-center gap-3">
                    <KeyboardHint keyName="Enter" />
                    <KeyboardHint keyName="Esc" />
                  </span>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export const CommandPalette = Object.assign(CommandPaletteBase, {
  HighlightedText,
});

export interface CommandPaletteTriggerProps {
  onClick?: () => void;
  placeholder?: string;
  className?: string;
  keys?: string[];
}

export function CommandPaletteTrigger({
  onClick,
  placeholder = 'Search...',
  className,
  keys = ['Cmd', 'K'],
}: CommandPaletteTriggerProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 rounded-xl border border-border bg-background px-4 py-2.5 text-left text-base text-muted-foreground transition-colors hover:bg-accent',
        className,
      )}
    >
      <Search size={16} className="shrink-0" />
      <span className="flex-1 truncate">{placeholder}</span>
      <KeyboardHint keys={keys} className="hidden sm:inline-flex" />
    </button>
  );
}

export default CommandPalette;
