/**
 * [INPUT]: react · ./dither-paint · ./lib · ./polar-context
 * [OUTPUT]: Radar · RadarProps
 * [POS]: packages/laper-design/src/charts/dither-kit/radar.tsx
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

import { useEffect } from 'react';
import type { DitherVariant } from './dither-paint';
import { isDevRuntime } from './lib';
import { usePolarPart } from './polar-context';

export interface RadarProps {
  dataKey: string;
  variant?: DitherVariant;
}

export function Radar({ dataKey, variant = 'gradient' }: RadarProps) {
  const ctx = usePolarPart('Radar', 'radar');
  const { registerVariant, unregisterVariant } = ctx;

  if (isDevRuntime() && !ctx.config[dataKey]) {
    console.warn(
      `<Radar dataKey="${dataKey}" />: "${dataKey}" is not in the chart \`config\`. Add it so the series has a color and label.`,
    );
  }

  useEffect(() => {
    registerVariant(dataKey, variant);
    return () => unregisterVariant(dataKey);
  }, [dataKey, variant, registerVariant, unregisterVariant]);

  return null;
}
