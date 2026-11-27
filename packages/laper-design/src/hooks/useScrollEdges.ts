/**
 * [INPUT]: react (useCallback, useLayoutEffect, useState) · ResizeObserver · MutationObserver
 * [OUTPUT]: useScrollEdges, ScrollEdges
 * [POS]: packages/laper-design/src/hooks/useScrollEdges.ts — detects top/bottom scroll overflow boundaries.
 * [PROTOCOL]: Update this header on change.
 */

import { useCallback, useLayoutEffect, useState, type RefObject } from 'react';

export interface ScrollEdges {
  top: boolean;
  bottom: boolean;
}

const NO_EDGES: ScrollEdges = { top: false, bottom: false };

export function useScrollEdges(ref?: RefObject<HTMLElement | null>) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [edges, setEdges] = useState<ScrollEdges>(NO_EDGES);

  const bind = useCallback(
    (node: HTMLElement | null) => {
      if (ref) ref.current = node;
      setEl(node);
    },
    [ref],
  );

  useLayoutEffect(() => {
    if (!el) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const top = el.scrollTop > 1;
      const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 1;
      setEdges((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    el.addEventListener('scroll', schedule, { passive: true });

    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    let content = el.firstElementChild;
    if (content) ro.observe(content);
    const mo = new MutationObserver(() => {
      const next = el.firstElementChild;
      if (next === content) return;
      if (content) ro.unobserve(content);
      content = next;
      if (content) ro.observe(content);
      schedule();
    });
    mo.observe(el, { childList: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      el.removeEventListener('scroll', schedule);
      ro.disconnect();
      mo.disconnect();
    };
  }, [el]);

  return { edges, bind };
}
