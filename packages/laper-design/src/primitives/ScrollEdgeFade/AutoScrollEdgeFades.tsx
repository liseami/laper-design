/**
 * [INPUT]: React (memo, useLayoutEffect, useState, RefObject), ScrollEdgeFade from ./index, ResizeObserver, MutationObserver
 * [OUTPUT]: AutoScrollEdgeFades component and AutoScrollEdgeFadesProps type
 * [POS]: packages/laper-design/src/primitives/ScrollEdgeFade/AutoScrollEdgeFades.tsx — automatic scroll edge blur detector for Ticket and ReceiptPaper roots
 * [PROTOCOL]: Update this header on change.
 */

import { memo, useLayoutEffect, useState, type RefObject } from 'react';
import ScrollEdgeFade from './index';

const SCROLL_CANDIDATE_SELECTOR = [
  '[data-overlayscrollbars-viewport]',
  '[data-scroll-body]',
  '[class*="overflow-y-auto"]',
  '[class*="overflow-y-scroll"]',
  '[class*="overflow-auto"]',
  '[class*="overflow-scroll"]',
  '[style*="overflow"]',
].join(', ');

interface EdgeOverlayItem {
  top: boolean;
  bottom: boolean;
  insetTop: number;
  insetBottom: number;
  insetLeft: number;
  insetRight: number;
}

function hasManualFadeSibling(el: HTMLElement): boolean {
  const host = el.hasAttribute('data-overlayscrollbars-viewport')
    ? el.closest('[data-overlayscrollbars]')?.parentElement
    : el.parentElement;
  if (!host) return false;
  for (let i = 0; i < host.children.length; i++) {
    const child = host.children[i];
    if (
      child.hasAttribute('data-scroll-edge-fade') &&
      !child.hasAttribute('data-auto-scroll-edge-fade')
    ) {
      return true;
    }
  }
  return false;
}

function sameItems(a: EdgeOverlayItem[], b: EdgeOverlayItem[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    const y = b[i];
    if (
      x.top !== y.top ||
      x.bottom !== y.bottom ||
      x.insetTop !== y.insetTop ||
      x.insetBottom !== y.insetBottom ||
      x.insetLeft !== y.insetLeft ||
      x.insetRight !== y.insetRight
    ) {
      return false;
    }
  }
  return true;
}

export interface AutoScrollEdgeFadesProps {
  containerRef: RefObject<HTMLElement | null>;
  className?: string;
}

function touchesScrollCandidate(nodes: NodeList): boolean {
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node.nodeType !== 1) continue;
    const el = node as Element;
    if (
      el.matches(SCROLL_CANDIDATE_SELECTOR) ||
      el.querySelector(SCROLL_CANDIDATE_SELECTOR) !== null
    ) {
      return true;
    }
  }
  return false;
}

interface TrackedEntry {
  el: HTMLElement;
  content: Element | null;
  insetTop: number;
  insetBottom: number;
  insetLeft: number;
  insetRight: number;
  valid: boolean;
}

export const AutoScrollEdgeFades = memo(function AutoScrollEdgeFades({
  containerRef,
  className,
}: AutoScrollEdgeFadesProps) {
  const [items, setItems] = useState<EdgeOverlayItem[]>([]);

  useLayoutEffect(() => {
    const root = containerRef.current;
    if (!root) return undefined;

    let tracked: TrackedEntry[] = [];
    let discoverRaf = 0;
    let measureRaf = 0;
    let needsGeometry = true;

    const emitItems = () => {
      if (tracked.length === 0) {
        setItems((prev) => (prev.length === 0 ? prev : []));
        return;
      }
      const next: EdgeOverlayItem[] = [];
      for (const entry of tracked) {
        const { el } = entry;
        if (
          !entry.valid ||
          el.clientHeight < 24 ||
          el.scrollHeight <= el.clientHeight + 2
        ) {
          continue;
        }
        next.push({
          top: el.scrollTop > 1,
          bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 1,
          insetTop: entry.insetTop,
          insetBottom: entry.insetBottom,
          insetLeft: entry.insetLeft,
          insetRight: entry.insetRight,
        });
      }
      setItems((prev) => (sameItems(prev, next) ? prev : next));
    };

    const runMeasure = () => {
      measureRaf = 0;
      if (tracked.length === 0) {
        setItems((prev) => (prev.length === 0 ? prev : []));
        return;
      }
      if (needsGeometry) {
        needsGeometry = false;
        const rootRect = root.getBoundingClientRect();
        if (rootRect.height <= 0 || rootRect.width <= 0) return;
        for (const entry of tracked) {
          const rect = entry.el.getBoundingClientRect();
          entry.valid = rect.height >= 24;
          entry.insetTop = Math.max(0, Math.round(rect.top - rootRect.top));
          entry.insetBottom = Math.max(
            0,
            Math.round(rootRect.bottom - rect.bottom),
          );
          entry.insetLeft = Math.max(0, Math.round(rect.left - rootRect.left));
          entry.insetRight = Math.max(
            0,
            Math.round(rootRect.right - rect.right),
          );
        }
      }
      emitItems();
    };

    const scheduleMeasure = (withGeometry: boolean) => {
      if (withGeometry) needsGeometry = true;
      if (measureRaf) return;
      measureRaf = requestAnimationFrame(runMeasure);
    };

    const onScroll = () => scheduleMeasure(false);
    const onResize = () => scheduleMeasure(true);
    const ro = new ResizeObserver(onResize);

    const detachAll = () => {
      for (const entry of tracked) {
        entry.el.removeEventListener('scroll', onScroll);
      }
      ro.disconnect();
      tracked = [];
    };

    const discover = () => {
      detachAll();
      ro.observe(root);

      const candidates = root.querySelectorAll<HTMLElement>(
        SCROLL_CANDIDATE_SELECTOR,
      );
      const found: TrackedEntry[] = [];

      candidates.forEach((el) => {
        if (el.closest('[data-scroll-edge-scope]') !== root) return;
        if (hasManualFadeSibling(el)) return;
        const oy = getComputedStyle(el).overflowY;
        if (oy !== 'auto' && oy !== 'scroll') return;
        found.push({
          el,
          content: el.firstElementChild,
          insetTop: 0,
          insetBottom: 0,
          insetLeft: 0,
          insetRight: 0,
          valid: false,
        });
      });

      tracked = found;
      for (const entry of tracked) {
        entry.el.addEventListener('scroll', onScroll, { passive: true });
        ro.observe(entry.el);
        if (entry.content) ro.observe(entry.content);
      }
      needsGeometry = true;
      runMeasure();
    };

    const scheduleDiscover = () => {
      if (discoverRaf) return;
      discoverRaf = requestAnimationFrame(() => {
        discoverRaf = 0;
        discover();
      });
    };

    discover();

    const mo = new MutationObserver((records) => {
      for (const entry of tracked) {
        if (!entry.el.isConnected) {
          scheduleDiscover();
          return;
        }
      }
      for (let i = 0; i < records.length; i++) {
        const r = records[i];
        if (
          touchesScrollCandidate(r.addedNodes) ||
          touchesScrollCandidate(r.removedNodes)
        ) {
          scheduleDiscover();
          return;
        }
      }
      let contentSwapped = false;
      for (const entry of tracked) {
        const nextContent = entry.el.firstElementChild;
        if (nextContent !== entry.content) {
          if (entry.content) ro.unobserve(entry.content);
          entry.content = nextContent;
          if (nextContent) ro.observe(nextContent);
          contentSwapped = true;
        }
      }
      if (contentSwapped) scheduleMeasure(true);
    });
    mo.observe(root, { childList: true, subtree: true });

    return () => {
      if (discoverRaf) cancelAnimationFrame(discoverRaf);
      if (measureRaf) cancelAnimationFrame(measureRaf);
      mo.disconnect();
      detachAll();
    };
  }, [containerRef]);

  if (items.length === 0) return null;

  const nodes = items.map((item, idx) => (
    <span key={idx} className="contents">
      <ScrollEdgeFade
        side="top"
        visible={item.top}
        auto
        className="z-20"
        style={{
          top: item.insetTop,
          left: item.insetLeft,
          right: item.insetRight,
        }}
      />
      <ScrollEdgeFade
        side="bottom"
        visible={item.bottom}
        auto
        className="z-20"
        style={{
          bottom: item.insetBottom,
          left: item.insetLeft,
          right: item.insetRight,
        }}
      />
    </span>
  ));

  if (className) {
    return (
      <div aria-hidden="true" className={className}>
        {nodes}
      </div>
    );
  }

  return <>{nodes}</>;
});

export default AutoScrollEdgeFades;
