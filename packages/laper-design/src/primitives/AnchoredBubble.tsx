/**
 * [INPUT]: React, react-dom createPortal, framer-motion, EASE/TRANSITION/VARIANTS from ../motion, AppleCard from ./AppleCard
 * [OUTPUT]: AnchoredBubble component and AnchoredBubbleProps / AnchoredBubblePlacement / AnchoredBubbleSurface types
 * [POS]: packages/laper-design/src/primitives/AnchoredBubble.tsx — portal speech-bubble overlay anchored to any DOM element with viewport clamping and pointer tail
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE, TRANSITION, VARIANTS } from '../motion';
import { AppleCard } from './AppleCard';

const GAP = 14;
const EDGE = 8;
const MENU_GAP = 8;
const HEAVY_SHADOW =
  '0 24px 64px -12px rgba(0,0,0,0.42), 0 8px 24px -8px rgba(0,0,0,0.26)';

const BUBBLE_TRANSITION = { duration: 0.18, ease: EASE.out };
const MOTION = {
  top: { hidden: { opacity: 0, scale: 0.96, y: 8 }, transition: BUBBLE_TRANSITION },
  right: {
    hidden: { opacity: 0, scale: 0.96, x: -8 },
    transition: BUBBLE_TRANSITION,
  },
  above: { hidden: VARIANTS.menuPop.initial, transition: TRANSITION.menu },
  bottom: {
    hidden: { opacity: 0, scale: 0.96, y: -8 },
    transition: BUBBLE_TRANSITION,
  },
} as const;

export type AnchoredBubblePlacement = 'right' | 'top' | 'bottom' | 'above';
export type AnchoredBubbleSurface = 'card' | 'background';

export interface AnchoredBubbleProps {
  anchorEl?: HTMLElement | null;
  isOpen?: boolean;
  onClose?: () => void;
  placement?: AnchoredBubblePlacement;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  width?: number;
  surface?: AnchoredBubbleSurface;
  className?: string;
  children?: React.ReactNode;
}

export function AnchoredBubble({
  anchorEl,
  isOpen,
  onClose,
  placement = 'right',
  width = 360,
  surface = 'card',
  className = '',
  onMouseEnter,
  onMouseLeave,
  children,
}: AnchoredBubbleProps) {
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{
    left: number;
    top: number;
    tailTop?: number;
    tailLeft?: number;
  } | null>(null);

  const recompute = useCallback(() => {
    if (!anchorEl || !bubbleRef.current) return;
    const bh = bubbleRef.current.offsetHeight || 320;
    const a = anchorEl.getBoundingClientRect();
    if (a.width === 0 && a.height === 0) return;

    const tailLeftFor = (left: number) =>
      Math.max(18, Math.min(a.left + a.width / 2 - left, width - 18));

    if (placement === 'bottom') {
      const anchorCX = a.left + a.width / 2;
      let left = anchorCX - width / 2;
      left = Math.max(EDGE, Math.min(left, window.innerWidth - width - EDGE));
      const top = Math.min(a.bottom + GAP, window.innerHeight - bh - EDGE);
      setPos({ left, top, tailLeft: tailLeftFor(left) });
      return;
    }
    if (placement === 'above') {
      let left = a.left;
      left = Math.max(EDGE, Math.min(left, window.innerWidth - width - EDGE));
      const top = Math.max(EDGE, a.top - MENU_GAP - bh);
      setPos({ left, top });
      return;
    }
    if (placement === 'top') {
      const anchorCX = a.left + a.width / 2;
      let left = anchorCX - width / 2;
      left = Math.max(EDGE, Math.min(left, window.innerWidth - width - EDGE));
      const top = Math.max(EDGE, a.top - GAP - bh);
      setPos({ left, top, tailLeft: tailLeftFor(left) });
      return;
    }
    let left = a.right + GAP;
    left = Math.min(left, window.innerWidth - width - EDGE);
    if (left < EDGE) left = EDGE;
    const anchorCY = a.top + a.height / 2;
    let top = anchorCY - bh / 2;
    top = Math.max(EDGE, Math.min(top, window.innerHeight - bh - EDGE));
    const tailTop = Math.max(18, Math.min(anchorCY - top, bh - 18));
    setPos({ left, top, tailTop });
  }, [anchorEl, placement, width]);

  useLayoutEffect(() => {
    if (!isOpen || !anchorEl) return;
    recompute();
    window.addEventListener('resize', recompute);
    window.addEventListener('scroll', recompute, true);
    const ro = new ResizeObserver(recompute);
    if (bubbleRef.current) ro.observe(bubbleRef.current);
    return () => {
      window.removeEventListener('resize', recompute);
      window.removeEventListener('scroll', recompute, true);
      ro.disconnect();
    };
  }, [isOpen, anchorEl, recompute]);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (bubbleRef.current?.contains(e.target as Node)) return;
      if (anchorEl?.contains(e.target as Node)) return;
      onClose?.();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose?.();
    };
    const id = requestAnimationFrame(() => {
      document.addEventListener('pointerdown', onPointerDown, true);
      document.addEventListener('keydown', onKey);
    });
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen, anchorEl, onClose]);

  if (typeof document === 'undefined') return null;

  const { hidden, transition } = MOTION[placement] ?? MOTION.right;
  const surfaceStyle: React.CSSProperties =
    surface === 'background'
      ? { boxShadow: HEAVY_SHADOW, backgroundColor: 'var(--background)' }
      : { boxShadow: HEAVY_SHADOW };
  const tailBg = surface === 'background' ? 'bg-background' : 'bg-card';

  return createPortal(
    <AnimatePresence>
      {isOpen && anchorEl && (
        <motion.div
          ref={bubbleRef}
          initial={hidden}
          animate={{ opacity: pos ? 1 : 0, scale: 1, x: 0, y: 0 }}
          exit={hidden}
          transition={transition}
          className="fixed z-[60]"
          style={{ left: pos?.left ?? -9999, top: pos?.top ?? 0, width }}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
        >
          <AppleCard
            className={`relative overflow-visible ${className}`}
            radius="2xl"
            shadowLevel={3}
            border
            style={surfaceStyle}
          >
            {placement === 'top' && (
              <div
                className={`absolute size-3 rotate-45 border-b border-r border-border ${tailBg}`}
                style={{ bottom: -6, left: (pos?.tailLeft ?? 24) - 6 }}
              />
            )}
            {placement === 'bottom' && (
              <div
                className={`absolute size-3 rotate-45 border-l border-t border-border ${tailBg}`}
                style={{ top: -6, left: (pos?.tailLeft ?? 24) - 6 }}
              />
            )}
            {placement === 'right' && (
              <div
                className={`absolute size-3 rotate-45 border-b border-l border-border ${tailBg}`}
                style={{ left: -6, top: (pos?.tailTop ?? 24) - 6 }}
              />
            )}
            {children}
          </AppleCard>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export default AnchoredBubble;
