/**
 * [INPUT]: React hooks and browser ResizeObserver
 * [OUTPUT]: useMeasuredHeight hook returning callback ref and measured pixel height
 * [POS]: packages/laper-design/src/ai/ThinkingTrace/useMeasuredHeight.ts
 * [PROTOCOL]: Update this header on change.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

export function useMeasuredHeight() {
  const [height, setHeight] = useState(0);
  const observerRef = useRef<ResizeObserver | null>(null);

  const ref = useCallback((node: HTMLElement | null) => {
    observerRef.current?.disconnect();
    observerRef.current = null;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setHeight(entry.contentRect.height);
    });
    observer.observe(node);
    observerRef.current = observer;
  }, []);

  useEffect(() => () => observerRef.current?.disconnect(), []);

  return { ref, height };
}
