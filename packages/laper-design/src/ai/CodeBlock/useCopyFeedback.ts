/**
 * [INPUT]: React hooks and browser navigator.clipboard API
 * [OUTPUT]: useCopyFeedback hook for copying text with transient feedback state
 * [POS]: packages/laper-design/src/ai/CodeBlock/useCopyFeedback.ts
 * [PROTOCOL]: Update this header on change.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

const COPIED_HOLD_MS = 1500;

export function useCopyFeedback(text: string, onCopy?: (text: string) => void) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const copy = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(true);
        onCopy?.(text);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setCopied(false), COPIED_HOLD_MS);
      })
      .catch(() => undefined);
  }, [text, onCopy]);

  return { copied, copy };
}
