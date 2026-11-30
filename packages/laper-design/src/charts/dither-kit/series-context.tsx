/**
 * [INPUT]: react (createContext, useContext) · ./palette (DitherSeed)
 * [OUTPUT]: SeriesContextValue · SeriesContext · useSeries
 * [POS]: packages/laper-design/src/charts/dither-kit/series-context.tsx — scoped context for Dot/ActiveDot
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

import { createContext, useContext } from 'react';
import type { DitherSeed } from './palette';

export interface SeriesContextValue {
  dataKey: string;
  seed: DitherSeed;
  dimmed: boolean;
}

export const SeriesContext = createContext<SeriesContextValue | null>(null);

export function useSeries(part: string): SeriesContextValue {
  const ctx = useContext(SeriesContext);
  if (!ctx) {
    throw new Error(`<${part} /> must be rendered inside a series (e.g. <Area />).`);
  }
  return ctx;
}
