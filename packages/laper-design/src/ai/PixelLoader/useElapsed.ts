/**
 * [INPUT]: React useEffect/useState
 * [OUTPUT]: useElapsed timer hook and formatElapsed formatter
 * [POS]: packages/laper-design/src/ai/PixelLoader/useElapsed.ts
 * [PROTOCOL]: Update this header on change.
 */

import { useEffect, useState } from 'react';

const TICK_MS = 100;
const SECONDS_PER_MINUTE = 60;

export function formatElapsed(seconds: number): string {
  if (seconds < SECONDS_PER_MINUTE) return `${seconds.toFixed(1)}s`;
  return `${Math.floor(seconds / SECONDS_PER_MINUTE)}m ${(seconds % SECONDS_PER_MINUTE).toFixed(1)}s`;
}

export function useElapsed(enabled: boolean): number {
  const [tenths, setTenths] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    const id = setInterval(() => setTenths((value) => value + 1), TICK_MS);
    return () => clearInterval(id);
  }, [enabled]);

  return tenths / 10;
}
