/**
 * [INPUT]: React useEffect/useRef/useState
 * [OUTPUT]: useSmoothStreamText hook smoothing bursty reasoning chunks into steady reading pace
 * [POS]: packages/laper-design/src/ai/ThinkingTrace/useSmoothStreamText.ts
 * [PROTOCOL]: Update this header on change.
 */

import { useEffect, useRef, useState } from 'react';

const BASE_CHARS_PER_SEC = 58;
const BACKLOG_GAIN = 1.45;
const MAX_CHARS_PER_SEC = 380;
const CATCHUP_MIN_PER_SEC = 160;

export function useSmoothStreamText(text: string, streaming: boolean) {
  const liveOriginRef = useRef(streaming);
  const [shownLen, setShownLen] = useState(() => (streaming ? 0 : text.length));
  const targetRef = useRef(text.length);
  const streamingRef = useRef(streaming);
  const cursorRef = useRef(streaming ? 0 : text.length);

  targetRef.current = text.length;
  streamingRef.current = streaming;
  if (streaming) liveOriginRef.current = true;

  if (cursorRef.current > text.length) {
    cursorRef.current = text.length;
  }

  const shouldAnimate = liveOriginRef.current && (streaming || shownLen < text.length);

  useEffect(() => {
    if (liveOriginRef.current) return;
    cursorRef.current = text.length;
    setShownLen(text.length);
  }, [text.length]);

  useEffect(() => {
    if (!shouldAnimate) return undefined;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.08, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const target = targetRef.current;
      const backlog = target - cursorRef.current;

      if (backlog > 0) {
        const dynamicRate = Math.min(MAX_CHARS_PER_SEC, BASE_CHARS_PER_SEC + backlog * BACKLOG_GAIN);
        const rate = streamingRef.current ? dynamicRate : Math.max(CATCHUP_MIN_PER_SEC, dynamicRate);
        cursorRef.current = Math.min(target, cursorRef.current + rate * dt);
        const nextInt = Math.floor(cursorRef.current);
        setShownLen((prev) => (prev === nextInt ? prev : nextInt));
      }

      if (streamingRef.current || cursorRef.current < targetRef.current) {
        rafId = requestAnimationFrame(tick);
      } else {
        setShownLen(targetRef.current);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [shouldAnimate]);

  const displayed = liveOriginRef.current ? text.slice(0, shownLen) : text;
  const revealing = streaming || (liveOriginRef.current && shownLen < text.length);
  return { displayed, revealing };
}
