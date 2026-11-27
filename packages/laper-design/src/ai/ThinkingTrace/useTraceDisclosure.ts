/**
 * [INPUT]: React useCallback/useEffect/useState
 * [OUTPUT]: useTraceDisclosure auto-expand / delayed-collapse disclosure hook with manual override
 * [POS]: packages/laper-design/src/ai/ThinkingTrace/useTraceDisclosure.ts
 * [PROTOCOL]: Update this header on change.
 */

import { useCallback, useEffect, useState } from 'react';

const AUTO_COLLAPSE_MS = 2200;

export function useTraceDisclosure(revealing: boolean, defaultExpanded = false, paused = false) {
  const [auto, setAuto] = useState(revealing || defaultExpanded);
  const [manual, setManual] = useState<boolean | null>(null);

  useEffect(() => {
    if (revealing) {
      setAuto(true);
      return undefined;
    }
    if (paused) return undefined;
    const id = setTimeout(() => setAuto(defaultExpanded), AUTO_COLLAPSE_MS);
    return () => clearTimeout(id);
  }, [revealing, defaultExpanded, paused]);

  const expanded = manual ?? auto;
  const toggle = useCallback(() => setManual((current) => !(current ?? auto)), [auto]);

  return { expanded, toggle };
}
