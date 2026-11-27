/**
 * [INPUT]: react · ./dither-paint · ./polar-context
 * [OUTPUT]: Pie · PieProps
 * [POS]: packages/laper-design/src/charts/dither-kit/pie.tsx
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
