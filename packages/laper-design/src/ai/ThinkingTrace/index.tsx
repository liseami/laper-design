/**
 * [INPUT]: React hooks, lucide-react icons (ChevronDown, Notebook), ShimmerText, StreamText, LaperScrollArea from ../../primitives, DUR/EASE_CSS from ../../motion, cn from ../../utils, co-located hooks & CSS
 * [OUTPUT]: ThinkingTrace collapsible reasoning disclosure component, ThinkingTraceLabels, ThinkingTraceProps
 * [POS]: packages/laper-design/src/ai/ThinkingTrace/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Notebook } from 'lucide-react';
import { ShimmerText } from '../ShimmerText';
import { StreamText } from '../StreamText';
import { LaperScrollArea } from '../../primitives';
import { DUR, EASE_CSS } from '../../motion';
import { cn } from '../../utils';
import { useTraceDisclosure } from './useTraceDisclosure';
import { useMeasuredHeight } from './useMeasuredHeight';
import { useSmoothStreamText } from './useSmoothStreamText';
import './ThinkingTrace.css';

const BODY_TRANSITION = [
  `grid-template-rows ${DUR.slow}s ${EASE_CSS.layoutEase}`,
  `opacity ${DUR.base}s ${EASE_CSS.layoutEase}`,
].join(', ');
const LINE_TRANSITION = `height ${DUR.grand}s ${EASE_CSS.layoutEase}`;
const CHEVRON_TRANSITION = `transform ${DUR.gentle}s ${EASE_CSS.layoutEase}`;

export interface ThinkingTraceLabels {
  active?: React.ReactNode;
  done?: React.ReactNode;
}

export interface ThinkingTraceProps {
  /** Reasoning text; grows continuously while streaming */
  text: string;
  /** Whether reasoning tokens are still arriving */
  streaming: boolean;
  /** Label rendered with ShimmerText while active (defaults to "Thinking...") */
  activeLabel?: React.ReactNode;
  /** Label rendered once reasoning settles (defaults to "Thought process") */
  doneLabel?: React.ReactNode;
  /** Optional i18n label overrides */
  labels?: ThinkingTraceLabels;
  /** Expanded state after settling (default: false) */
  defaultExpanded?: boolean;
  /** Leading header glyph (defaults to lucide Notebook) */
  icon?: React.ReactNode;
  /** Optional custom body renderer (e.g. Markdown); defaults to StreamText */
  renderBody?: (displayed: string, revealing: boolean) => React.ReactNode;
  className?: string;
}

export const ThinkingTrace = ({
  text,
  streaming,
  activeLabel,
  doneLabel,
  labels,
  defaultExpanded = false,
  icon,
  renderBody,
  className,
}: ThinkingTraceProps) => {
  const resolvedActiveLabel = activeLabel ?? labels?.active ?? 'Thinking...';
  const resolvedDoneLabel = doneLabel ?? labels?.done ?? 'Thought process';
  const bodyId = useId();
  const [hovered, setHovered] = useState(false);
  const { displayed, revealing } = useSmoothStreamText(text, streaming);
  const { expanded, toggle } = useTraceDisclosure(revealing, defaultExpanded, hovered);
  const { ref: measureRef, height } = useMeasuredHeight();
  const viewportRef = useRef<HTMLElement | null>(null);
  const innerPinnedRef = useRef(true);
  const innerRafRef = useRef(0);
  const innerProgRaf1Ref = useRef(0);
  const innerProgRaf2Ref = useRef(0);
  const innerProgRef = useRef(false);
  const innerLastTsRef = useRef(0);
  const innerVirtualTopRef = useRef(0);
  const innerDetachRef = useRef<(() => void) | null>(null);
  const [fadeEdges, setFadeEdges] = useState({ top: false, bottom: false });

  const syncFadeEdges = useCallback((vp: HTMLElement, overrideTop?: number) => {
    const topVal = overrideTop ?? vp.scrollTop;
    const top = topVal > 4;
    const bottom = vp.scrollHeight - topVal - vp.clientHeight > 4;
    setFadeEdges((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }));
  }, []);

  const writeInnerScrollTop = useCallback((vp: HTMLElement, nextTop: number) => {
    const rounded = Math.round(nextTop);
    if (Math.round(vp.scrollTop) === rounded) return;
    innerProgRef.current = true;
    if (innerProgRaf1Ref.current) {
      cancelAnimationFrame(innerProgRaf1Ref.current);
      innerProgRaf1Ref.current = 0;
    }
    if (innerProgRaf2Ref.current) {
      cancelAnimationFrame(innerProgRaf2Ref.current);
      innerProgRaf2Ref.current = 0;
    }
    vp.scrollTop = rounded;
    innerProgRaf1Ref.current = requestAnimationFrame(() => {
      innerProgRaf1Ref.current = 0;
      innerProgRaf2Ref.current = requestAnimationFrame(() => {
        innerProgRaf2Ref.current = 0;
        innerProgRef.current = false;
      });
    });
  }, []);

  const stopInnerLoop = useCallback(() => {
    if (innerRafRef.current) {
      cancelAnimationFrame(innerRafRef.current);
      innerRafRef.current = 0;
    }
    innerLastTsRef.current = 0;
  }, []);

  const attachInnerIntent = useCallback((vp: HTMLElement) => {
    innerDetachRef.current?.();
    const unpin = () => {
      innerPinnedRef.current = false;
      stopInnerLoop();
    };
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY < 0) unpin();
    };
    vp.addEventListener('wheel', onWheel, { passive: true });
    innerDetachRef.current = () => vp.removeEventListener('wheel', onWheel);
  }, [stopInnerLoop]);

  const handleInitialized = useCallback((instance: { elements?: () => { viewport?: HTMLElement } }) => {
    const vp = instance?.elements?.().viewport ?? null;
    viewportRef.current = vp;
    if (vp) {
      attachInnerIntent(vp);
      syncFadeEdges(vp);
    }
  }, [attachInnerIntent, syncFadeEdges]);

  const handleInnerScroll = useCallback((instance: { elements?: () => { viewport?: HTMLElement } }) => {
    const viewport = instance?.elements?.().viewport;
    if (!viewport) return;
    if (viewportRef.current !== viewport) {
      viewportRef.current = viewport;
      attachInnerIntent(viewport);
    }
    if (!innerProgRef.current) {
      const dist = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;
      if (dist <= 28) innerPinnedRef.current = true;
    }
    syncFadeEdges(viewport);
  }, [attachInnerIntent, syncFadeEdges]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!expanded || !viewport) return undefined;
    syncFadeEdges(viewport);
    if (!revealing || !innerPinnedRef.current) return undefined;
    if (innerRafRef.current) return undefined;

    innerVirtualTopRef.current = viewport.scrollTop;
    innerLastTsRef.current = performance.now();

    const step = (now: number) => {
      innerRafRef.current = 0;
      const vp = viewportRef.current;
      if (!vp || !innerPinnedRef.current) return;
      const dt = Math.min(0.05, Math.max(0.004, (now - innerLastTsRef.current) / 1000));
      innerLastTsRef.current = now;
      const target = Math.max(0, vp.scrollHeight - vp.clientHeight);
      const diff = target - innerVirtualTopRef.current;
      if (diff <= 0.75) {
        const roundedTarget = Math.round(target);
        syncFadeEdges(vp, roundedTarget);
        writeInnerScrollTop(vp, roundedTarget);
        innerVirtualTopRef.current = roundedTarget;
        return;
      }
      const alpha = Math.min(0.4, 1 - Math.exp(-11.5 * dt));
      innerVirtualTopRef.current += diff * alpha;
      const nextRounded = Math.round(innerVirtualTopRef.current);
      syncFadeEdges(vp, nextRounded);
      writeInnerScrollTop(vp, nextRounded);
      innerRafRef.current = requestAnimationFrame(step);
    };
    innerRafRef.current = requestAnimationFrame(step);
    return undefined;
  }, [displayed, revealing, expanded, syncFadeEdges, writeInnerScrollTop]);

  useEffect(() => () => {
    stopInnerLoop();
    if (innerProgRaf1Ref.current) cancelAnimationFrame(innerProgRaf1Ref.current);
    if (innerProgRaf2Ref.current) cancelAnimationFrame(innerProgRaf2Ref.current);
    innerDetachRef.current?.();
  }, [stopInnerLoop]);

  return (
    <div
      className={cn('flex w-full flex-col', className)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={bodyId}
        onClick={toggle}
        className="-mx-1.5 flex min-h-7 w-fit max-w-full items-center gap-2 rounded-lg px-1.5 py-1 transition-colors duration-150 hover:bg-sidebar-selected"
      >
        <span
          aria-hidden
          className={cn(
            'flex size-4 shrink-0 items-center justify-center transition-colors duration-200',
            revealing ? 'text-tech-green' : 'text-rail-glyph',
          )}
        >
          {icon ?? <Notebook size={15} />}
        </span>
        <span role="status" className="min-w-0 truncate">
          {revealing ? (
            <ShimmerText text={resolvedActiveLabel} className="text-sm font-medium" />
          ) : (
            <span key="done" className="thinking-trace-fade text-sm font-medium text-muted-foreground">
              {resolvedDoneLabel}
            </span>
          )}
        </span>
        <ChevronDown
          size={14}
          aria-hidden
          className="shrink-0 text-rail-glyph"
          style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: CHEVRON_TRANSITION }}
        />
      </button>

      <div
        id={bodyId}
        className="thinking-trace-body grid"
        style={{ gridTemplateRows: expanded ? '1fr' : '0fr', opacity: expanded ? 1 : 0, transition: BODY_TRANSITION }}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="relative mt-1 ml-1.5 pl-4">
            <span
              aria-hidden
              className="thinking-trace-line absolute left-0.5 top-0 w-px bg-hairline"
              style={{ height, transition: LINE_TRANSITION }}
            />
            <div ref={measureRef} className="relative">
              <div
                className="thinking-trace-scroll-wrap"
                data-fade-top={fadeEdges.top ? 'true' : undefined}
                data-fade-bottom={fadeEdges.bottom ? 'true' : undefined}
              >
                <LaperScrollArea
                  className="max-h-[380px]"
                  hideHorizontal
                  onInitialized={handleInitialized}
                  onScroll={handleInnerScroll}
                >
                  <div className="py-2 [overflow-anchor:none]">
                    {renderBody ? (
                      renderBody(displayed, revealing)
                    ) : (
                      <p className="m-0 whitespace-pre-wrap break-words py-1 pr-2 text-sm leading-relaxed text-muted-foreground">
                        <StreamText text={displayed} live streaming={revealing} caret={revealing} />
                      </p>
                    )}
                  </div>
                </LaperScrollArea>
              </div>
              {fadeEdges.top && <div aria-hidden className="thinking-trace-edge thinking-trace-edge-top" />}
              {fadeEdges.bottom && <div aria-hidden className="thinking-trace-edge thinking-trace-edge-bottom" />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThinkingTrace;
