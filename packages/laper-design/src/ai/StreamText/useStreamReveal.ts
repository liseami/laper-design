/**
 * [INPUT]: React useEffect/useRef/useState
 * [OUTPUT]: useStreamReveal self-timed character reveal hook and StreamRevealOptions
 * [POS]: packages/laper-design/src/ai/StreamText/useStreamReveal.ts
 * [PROTOCOL]: Update this header on change.
 */

import { useEffect, useRef, useState } from 'react';

export interface StreamRevealOptions {
  enabled: boolean;
  charsPerTick: number;
  tickMs: number;
  onProgress?: () => void;
  onDone?: () => void;
}

export function useStreamReveal(text: string, options: StreamRevealOptions): number {
  const { enabled, charsPerTick, tickMs } = options;
  const [count, setCount] = useState(0);
  const onProgressRef = useRef(options.onProgress);
  const onDoneRef = useRef(options.onDone);
  onProgressRef.current = options.onProgress;
  onDoneRef.current = options.onDone;

  useEffect(() => {
    if (!enabled) return undefined;
    setCount(0);
    let shown = 0;
    const id = setInterval(() => {
      shown = Math.min(shown + charsPerTick, text.length);
      setCount(shown);
      onProgressRef.current?.();
      if (shown >= text.length) {
        clearInterval(id);
        onDoneRef.current?.();
      }
    }, tickMs);
    return () => clearInterval(id);
  }, [enabled, text, charsPerTick, tickMs]);

  return enabled ? count : text.length;
}
