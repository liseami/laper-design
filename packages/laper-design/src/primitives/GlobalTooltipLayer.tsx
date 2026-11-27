/**
 * [INPUT]: React, react-dom createPortal, cn from ../utils, tooltip skin constants from ./tooltip
 * [OUTPUT]: GlobalTooltipLayer — delegated document-level replacement for native HTML title attributes
 * [POS]: packages/laper-design/src/primitives/GlobalTooltipLayer.tsx — zero-overhead root tooltip fallback sharing Tooltip skin and timing
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../utils';
import {
  TOOLTIP_POPUP_CLASS,
  TOOLTIP_SIDE_OFFSET,
  TooltipArrowSvg,
} from './tooltip';

const SHOW_DELAY_MS = 600;
const WARM_WINDOW_MS = 300;
const HIDE_DELAY_MS = 60;
const OFFSET = TOOLTIP_SIDE_OFFSET;
const VIEWPORT_GUTTER = 12;
const MAX_WIDTH = 280;
const ARROW_W = 20;

type TooltipSide = 'top' | 'bottom';

interface TooltipState {
  text: string;
  x: number;
  y: number;
  side: TooltipSide;
  arrowShift: number;
  instant: boolean;
}

type TooltipElement = HTMLElement & {
  dataset: DOMStringMap & {
    laperTitle?: string;
    tooltip?: string;
    tooltipDisabled?: string;
  };
};

function findTooltipElement(target: EventTarget | null): TooltipElement | null {
  if (!(target instanceof Element)) return null;
  const el = target.closest('[data-tooltip], [title]') as TooltipElement | null;
  if (!el || el.dataset.tooltipDisabled === 'true') return null;
  return el;
}

function textFor(el: TooltipElement): string {
  const explicit = el.dataset.tooltip;
  const attrTitle = el.getAttribute('title');
  const cached = el.dataset.laperTitle;
  const text = (explicit || attrTitle || cached || '').trim();
  if (attrTitle) {
    el.dataset.laperTitle = attrTitle;
    el.removeAttribute('title');
    if (!el.getAttribute('aria-label')) {
      el.setAttribute('aria-label', attrTitle);
    }
  }
  return text;
}

function positionFor(
  el: TooltipElement,
  text: string,
  instant: boolean,
): TooltipState {
  const rect = el.getBoundingClientRect();
  const estimatedWidth = Math.min(MAX_WIDTH, Math.max(44, text.length * 7 + 20));
  const anchorX = rect.left + rect.width / 2;
  const x = Math.min(
    window.innerWidth - VIEWPORT_GUTTER - estimatedWidth / 2,
    Math.max(VIEWPORT_GUTTER + estimatedWidth / 2, anchorX),
  );
  const maxShift = Math.max(0, estimatedWidth / 2 - ARROW_W / 2 - 6);
  const arrowShift = Math.max(-maxShift, Math.min(maxShift, anchorX - x));
  const preferTop = rect.top >= 40;
  const side: TooltipSide = preferTop ? 'top' : 'bottom';
  const y = preferTop ? rect.top - OFFSET : rect.bottom + OFFSET;
  return { text, x, y, side, arrowShift, instant };
}

export function GlobalTooltipLayer() {
  const [tip, setTip] = useState<TooltipState | null>(null);
  const activeElRef = useRef<TooltipElement | null>(null);
  const showTimerRef = useRef<number>(0);
  const hideTimerRef = useRef<number>(0);
  const tipVisibleRef = useRef(false);
  const warmUntilRef = useRef(0);

  const clearTimers = useCallback(() => {
    if (showTimerRef.current) window.clearTimeout(showTimerRef.current);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    showTimerRef.current = 0;
    hideTimerRef.current = 0;
  }, []);

  const showFor = useCallback((el: TooltipElement) => {
    const text = textFor(el);
    if (!text) return;
    activeElRef.current = el;
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    const warm = tipVisibleRef.current || Date.now() < warmUntilRef.current;
    showTimerRef.current = window.setTimeout(
      () => {
        if (activeElRef.current !== el) return;
        tipVisibleRef.current = true;
        setTip(positionFor(el, text, warm));
      },
      warm ? 0 : SHOW_DELAY_MS,
    );
  }, []);

  const hide = useCallback(() => {
    if (showTimerRef.current) window.clearTimeout(showTimerRef.current);
    showTimerRef.current = 0;
    activeElRef.current = null;
    hideTimerRef.current = window.setTimeout(() => {
      if (tipVisibleRef.current) {
        warmUntilRef.current = Date.now() + WARM_WINDOW_MS;
      }
      tipVisibleRef.current = false;
      setTip(null);
      hideTimerRef.current = 0;
    }, HIDE_DELAY_MS);
  }, []);

  const refreshRafRef = useRef<number>(0);

  const refreshPosition = useCallback(() => {
    if (!activeElRef.current || refreshRafRef.current) return;
    refreshRafRef.current = window.requestAnimationFrame(() => {
      refreshRafRef.current = 0;
      const el = activeElRef.current;
      if (!el) return;
      const text = textFor(el);
      if (!text) return;
      setTip(positionFor(el, text, true));
    });
  }, []);

  useEffect(() => {
    const onPointerOver = (event: PointerEvent) => {
      const el = findTooltipElement(event.target);
      if (!el) return;
      clearTimers();
      showFor(el);
    };
    const onPointerOut = (event: PointerEvent) => {
      const el = activeElRef.current;
      if (!el) return;
      const next = event.relatedTarget;
      if (next instanceof Node && el.contains(next)) return;
      hide();
    };
    const onFocusIn = (event: FocusEvent) => {
      const el = findTooltipElement(event.target);
      if (!el) return;
      clearTimers();
      showFor(el);
    };
    const onFocusOut = () => hide();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') hide();
    };

    document.addEventListener('pointerover', onPointerOver, true);
    document.addEventListener('pointerout', onPointerOut, true);
    document.addEventListener('focusin', onFocusIn, true);
    document.addEventListener('focusout', onFocusOut, true);
    document.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('scroll', refreshPosition, true);
    window.addEventListener('resize', refreshPosition);
    return () => {
      clearTimers();
      if (refreshRafRef.current) {
        window.cancelAnimationFrame(refreshRafRef.current);
      }
      document.removeEventListener('pointerover', onPointerOver, true);
      document.removeEventListener('pointerout', onPointerOut, true);
      document.removeEventListener('focusin', onFocusIn, true);
      document.removeEventListener('focusout', onFocusOut, true);
      document.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('scroll', refreshPosition, true);
      window.removeEventListener('resize', refreshPosition);
    };
  }, [clearTimers, hide, refreshPosition, showFor]);

  if (!tip || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="pointer-events-none fixed z-[2147483647]"
      style={{
        left: tip.x,
        top: tip.side === 'bottom' ? tip.y : undefined,
        bottom: tip.side === 'top' ? window.innerHeight - tip.y : undefined,
        transform: 'translateX(-50%)',
      }}
    >
      <div
        role="tooltip"
        data-instant={tip.instant ? '' : undefined}
        className={cn(TOOLTIP_POPUP_CLASS, 'relative max-w-[280px]')}
        style={
          {
            '--tooltip-origin':
              tip.side === 'top' ? 'bottom center' : 'top center',
          } as React.CSSProperties
        }
      >
        <TooltipArrowSvg
          className={cn(
            'absolute left-1/2',
            tip.side === 'top' ? 'top-full -mt-0.5' : 'bottom-full -mb-0.5',
          )}
          style={{
            transform: `translateX(calc(-50% + ${tip.arrowShift}px))${
              tip.side === 'top' ? ' rotate(180deg)' : ''
            }`,
          }}
        />
        {tip.text}
      </div>
    </div>,
    document.body,
  );
}

export default GlobalTooltipLayer;
