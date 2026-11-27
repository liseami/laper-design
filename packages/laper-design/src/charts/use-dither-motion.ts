/**
 * [INPUT]: react (useSyncExternalStore) · ./dither-kit/palette (getPaletteVersion, subscribePaletteChange) · ./chart-motion
 * [OUTPUT]: useDitherMotion · DitherMotionOverrides · DitherMotionResult
 * [POS]: packages/laper-design/src/charts/use-dither-motion.ts — dark-mode palette cache invalidation & replay bridge
 * [PROTOCOL]: Update this header on change.
 */

import { useSyncExternalStore } from 'react';
import { CHART_MOTION } from './chart-motion';
import type { BloomInput } from './dither-kit/dither-paint';
import { getPaletteVersion, subscribePaletteChange } from './dither-kit/palette';

const getServerThemeRevision = () => 0;

export interface DitherMotionOverrides {
  animate?: boolean;
  animationDuration?: number;
  bloom?: BloomInput;
  bloomOnHover?: boolean;
}

export interface DitherMotionResult {
  animate: boolean;
  animationDuration: number;
  bloom: BloomInput;
  bloomOnHover: boolean;
  replayToken: string;
}

export function useDitherMotion(
  replayToken?: string | number,
  overrides: DitherMotionOverrides = {},
): DitherMotionResult {
  const currentThemeRevision = useSyncExternalStore(
    subscribePaletteChange,
    getPaletteVersion,
    getServerThemeRevision,
  );

  const defaults = CHART_MOTION.active;
  return {
    animate: overrides.animate ?? defaults.animate,
    animationDuration: overrides.animationDuration ?? defaults.animationDuration,
    bloom: overrides.bloom ?? defaults.bloom,
    bloomOnHover: overrides.bloomOnHover ?? defaults.bloomOnHover,
    replayToken: `${replayToken ?? 0}:${currentThemeRevision}:active`,
  };
}
