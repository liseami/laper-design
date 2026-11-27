/**
 * [INPUT]: React hooks and browser IntersectionObserver / hashchange
 * [OUTPUT]: useTableOfContentsActiveId scrollspy hook, UseTableOfContentsActiveIdOptions, UseTableOfContentsActiveIdResult
 * [POS]: packages/laper-design/src/signature/TableOfContents/useTableOfContentsActiveId.ts
 * [PROTOCOL]: Update this header on change.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseTableOfContentsActiveIdOptions {
  ids: string[];
  offset?: number;
  root?: Element | null;
  trackHash?: boolean;
}

export interface UseTableOfContentsActiveIdResult {
  activeId: string | null;
  selectSection: (id: string) => void;
}

const SCROLL_SETTLE_MS = 150;

export function useTableOfContentsActiveId({
  ids,
  offset = 0,
  root = null,
  trackHash = true,
}: UseTableOfContentsActiveIdOptions): UseTableOfContentsActiveIdResult {
  const [activeId, setActiveId] = useState<string | null>(null);
  const pinned = useRef(false);
  const idsKey = ids.join('\0');

  useEffect(() => {
    if (typeof document === 'undefined' || typeof IntersectionObserver === 'undefined') return undefined;
    const elements = idsKey
      .split('\0')
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return undefined;

    const intersecting = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) intersecting.add(entry.target);
          else intersecting.delete(entry.target);
        }
        const first = elements.find((el) => intersecting.has(el));
        if (first && !pinned.current) setActiveId(first.id);
      },
      { root, rootMargin: `-${offset}px 0px 0px 0px` },
    );
    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [idsKey, offset, root]);

  const settleTimer = useRef<number | undefined>(undefined);
  const cancelPendingUnpin = useRef<(() => void) | null>(null);

  const selectSection = useCallback(
    (id: string) => {
      cancelPendingUnpin.current?.();
      pinned.current = true;
      setActiveId(id);

      if (typeof window === 'undefined') return;
      const scrollTarget: EventTarget = root ?? window;
      const armSettleTimer = () => {
        window.clearTimeout(settleTimer.current);
        settleTimer.current = window.setTimeout(() => {
          cancelPendingUnpin.current?.();
          pinned.current = false;
        }, SCROLL_SETTLE_MS);
      };
      scrollTarget.addEventListener('scroll', armSettleTimer, { passive: true });
      cancelPendingUnpin.current = () => {
        window.clearTimeout(settleTimer.current);
        scrollTarget.removeEventListener('scroll', armSettleTimer);
        cancelPendingUnpin.current = null;
      };
      armSettleTimer();
    },
    [root],
  );

  useEffect(() => () => cancelPendingUnpin.current?.(), []);

  useEffect(() => {
    if (!trackHash || typeof window === 'undefined') return undefined;
    const knownIds = new Set(idsKey.split('\0'));
    const syncFromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id && knownIds.has(id)) selectSection(id);
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [trackHash, idsKey, selectSection]);

  return { activeId, selectSection };
}
