/**
 * [INPUT]: React useEffect
 * [OUTPUT]: HighlightRange, matchRanges substring matcher, useCommandPaletteShortcut Cmd/Ctrl+K listener
 * [POS]: packages/laper-design/src/signature/CommandPalette/lib.ts
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { useEffect } from 'react';

export type HighlightRange = [number, number];

export function matchRanges(text: string, query: string): HighlightRange[] {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q || !text) return [];
  const hay = String(text).toLowerCase();
  const out: HighlightRange[] = [];
  for (const word of q.split(/\s+/)) {
    let from = 0;
    for (;;) {
      const i = hay.indexOf(word, from);
      if (i < 0) break;
      out.push([i, i + word.length - 1]);
      from = i + word.length;
    }
  }
  return out;
}

export function useCommandPaletteShortcut(setOpen: React.Dispatch<React.SetStateAction<boolean>>): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [setOpen]);
}
