/**
 * [INPUT]: react · ./dither-paint · ./polar-context
 * [OUTPUT]: Pie · PieProps
 * [POS]: packages/laper-design/src/charts/dither-kit/pie.tsx
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

'use client';

import { useEffect } from 'react';
import type { DitherVariant } from './dither-paint';
import { usePolarPart } from './polar-context';

export interface PieProps {
  variant?: DitherVariant;
}

export function Pie({ variant = 'gradient' }: PieProps) {
  const ctx = usePolarPart('Pie', 'pie');
  const { registerVariant, unregisterVariant } = ctx;

  useEffect(() => {
    registerVariant('*', variant);
    return () => unregisterVariant('*');
  }, [variant, registerVariant, unregisterVariant]);

  return null;
}
