/**
 * [INPUT]: react (useCallback, useEffect, useRef, useState)
 * [OUTPUT]: useResizableWidth, ResizeEdge, UseResizableWidthOptions, ResizeHandleProps, UseResizableWidthResult
 * [POS]: packages/laper-design/src/hooks/useResizableWidth.ts — pointer-capture + rAF-batched panel resizing hook.
 * [PROTOCOL]: Update this header on change.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type * as React from 'react';

const KEY_STEP = 16;

export type ResizeEdge = 'left' | 'right';

export interface ResizableWidthStorage {
  get: (key: string) => number | null;
  set: (key: string, width: number) => void;
}

const defaultStorage: ResizableWidthStorage = {
  get(key: string): number | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(`laper-panel-width:${key}`);
      if (raw === null) return null;
      const parsed = Number(raw);
      return Number.isFinite(parsed) ? parsed : null;
    } catch {
      return null;
    }
  },
  set(key: string, width: number): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(`laper-panel-width:${key}`, String(Math.round(width)));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  },
};

export interface UseResizableWidthOptions {
  /** Optional persistence key; omit to disable persistence */
  storageKey?: string;
  defaultWidth: number;
  min: number;
  max: number;
  edge: ResizeEdge;
  /** Optional custom persistence adapter (defaults to localStorage) */
  storage?: ResizableWidthStorage;
}

export interface ResizeHandleProps {
  onPointerDown: (e: React.PointerEvent) => void;
  onDoubleClick: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  'aria-valuenow': number;
  'aria-valuemin': number;
  'aria-valuemax': number;
}

export interface UseResizableWidthResult {
  width: number;
  isResizing: boolean;
  handleProps: ResizeHandleProps;
}

export function useResizableWidth({
  storageKey,
  defaultWidth,
  min,
  max,
  edge,
  storage = defaultStorage,
}: UseResizableWidthOptions): UseResizableWidthResult {
  const clamp = useCallback((w: number) => Math.min(max, Math.max(min, w)), [min, max]);
  const storageRef = useRef(storage);
  storageRef.current = storage;

  const [width, setWidth] = useState(() => {
    const persisted = storageKey ? storage.get(storageKey) : null;
    return clamp(persisted ?? defaultWidth);
  });
  const [isResizing, setIsResizing] = useState(false);

  const widthRef = useRef(width);
  const stopRef = useRef<(() => void) | null>(null);

  const commit = useCallback((w: number) => {
    widthRef.current = w;
    setWidth(w);
  }, []);

  const persist = useCallback(
    (w: number) => {
      if (storageKey) storageRef.current.set(storageKey, w);
    },
    [storageKey],
  );

  useEffect(() => {
    const next = clamp(widthRef.current);
    if (next !== widthRef.current) commit(next);
  }, [clamp, commit]);

  useEffect(() => () => stopRef.current?.(), []);

  const sign = edge === 'right' ? 1 : -1;

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();

      const target = e.currentTarget as HTMLElement;
      const pointerId = e.pointerId;
      const startX = e.clientX;
      const startWidth = widthRef.current;
      let lastX = startX;
      let frame = 0;

      target.setPointerCapture(pointerId);

      const body = document.body;
      const prevUserSelect = body.style.userSelect;
      const prevCursor = body.style.cursor;
      body.style.userSelect = 'none';
      body.style.cursor = 'col-resize';

      const widthAt = (x: number) => clamp(startWidth + sign * (x - startX));

      const onMove = (ev: PointerEvent) => {
        lastX = ev.clientX;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          commit(widthAt(lastX));
        });
      };

      const stop = () => {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        target.removeEventListener('pointermove', onMove);
        target.removeEventListener('pointerup', onEnd);
        target.removeEventListener('pointercancel', onEnd);
        target.removeEventListener('lostpointercapture', onEnd);
        if (target.hasPointerCapture(pointerId)) target.releasePointerCapture(pointerId);
        body.style.userSelect = prevUserSelect;
        body.style.cursor = prevCursor;
        stopRef.current = null;
      };

      const onEnd = () => {
        stop();
        const final = widthAt(lastX);
        commit(final);
        persist(final);
        setIsResizing(false);
      };

      target.addEventListener('pointermove', onMove);
      target.addEventListener('pointerup', onEnd);
      target.addEventListener('pointercancel', onEnd);
      target.addEventListener('lostpointercapture', onEnd);
      stopRef.current = stop;
      setIsResizing(true);
    },
    [clamp, commit, persist, sign],
  );

  const onDoubleClick = useCallback(() => {
    const next = clamp(defaultWidth);
    commit(next);
    persist(next);
  }, [clamp, commit, defaultWidth, persist]);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      const next = clamp(widthRef.current + sign * dir * KEY_STEP);
      commit(next);
      persist(next);
    },
    [clamp, commit, persist, sign],
  );

  return {
    width,
    isResizing,
    handleProps: {
      onPointerDown,
      onDoubleClick,
      onKeyDown,
      'aria-valuenow': Math.round(width),
      'aria-valuemin': min,
      'aria-valuemax': max,
    },
  };
}
