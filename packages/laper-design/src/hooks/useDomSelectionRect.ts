/**
 * [INPUT]: react (useCallback, useEffect, useState) · window.getSelection
 * [OUTPUT]: useDomSelectionRect, DomSelectionSnapshot, UseDomSelectionRectOptions
 * [POS]: packages/laper-design/src/hooks/useDomSelectionRect.ts — floating selection capsule positioning hook.
 * [PROTOCOL]: Update this header on change.
 */

import { useCallback, useEffect, useState, type RefObject } from 'react';

export interface DomSelectionSnapshot {
  rect: DOMRect;
  text: string;
}

export interface UseDomSelectionRectOptions {
  frozen?: boolean;
}

function selectionInContainer(sel: Selection | null, container: Node | null): boolean {
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed || !container) return false;
  const { anchorNode, focusNode } = sel;
  return !!(
    anchorNode &&
    focusNode &&
    container.contains(anchorNode) &&
    container.contains(focusNode)
  );
}

function measureSelection(container: Node | null): DomSelectionSnapshot | null {
  const sel = typeof window !== 'undefined' ? window.getSelection() : null;
  if (!sel || !selectionInContainer(sel, container)) return null;
  try {
    const range = sel.getRangeAt(0);
    const rects = range.getClientRects();
    const rect = rects.length > 0 ? rects[0]! : range.getBoundingClientRect();
    const text = (range.toString() ?? '').trim();
    if ((rect.width === 0 && rect.height === 0) || !text) return null;
    return { rect, text };
  } catch {
    return null;
  }
}

export function useDomSelectionRect(
  containerRef: RefObject<HTMLElement | null>,
  { frozen = false }: UseDomSelectionRectOptions = {},
): DomSelectionSnapshot | null {
  const [snapshot, setSnapshot] = useState<DomSelectionSnapshot | null>(null);

  const remeasure = useCallback(() => {
    setSnapshot(measureSelection(containerRef?.current));
  }, [containerRef]);

  useEffect(() => {
    if (frozen || typeof document === 'undefined') return undefined;
    let timer = 0;
    const onChange = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(remeasure, 0);
    };
    document.addEventListener('selectionchange', onChange);
    document.addEventListener('mouseup', onChange);
    return () => {
      if (timer) window.clearTimeout(timer);
      document.removeEventListener('selectionchange', onChange);
      document.removeEventListener('mouseup', onChange);
    };
  }, [frozen, remeasure]);

  const visible = !!snapshot;
  useEffect(() => {
    if (!visible || frozen) return undefined;
    let raf = 0;
    const onMove = () => {
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          remeasure();
        });
      }
    };
    window.addEventListener('scroll', onMove, true);
    window.addEventListener('resize', onMove);
    return () => {
      window.removeEventListener('scroll', onMove, true);
      window.removeEventListener('resize', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [visible, frozen, remeasure]);

  return snapshot;
}
