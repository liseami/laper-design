/**
 * [INPUT]: react (useSyncExternalStore) · ../utils (subscribeDarkMode) · ./dither-kit/palette · ./chart-motion
 * [OUTPUT]: useDitherMotion · DitherMotionOverrides · DitherMotionResult
 * [POS]: packages/laper-design/src/charts/use-dither-motion.ts — dark-mode palette cache invalidation & replay bridge
 * [PROTOCOL]: Update this header on change.
 */

import { useSyncExternalStore } from 'react';
import { subscribeDarkMode } from '../utils';
import { CHART_MOTION } from './chart-motion';
import type { BloomInput } from './dither-kit/dither-paint';
import { clearPaletteCache } from './dither-kit/palette';

let themeRevision = 0;
let unsubscribeDarkMode: (() => void) | null = null;
const themeListeners = new Set<() => void>();

const subscribeTheme = (listener: () => void) => {
  themeListeners.add(listener);
  if (!unsubscribeDarkMode) {
    unsubscribeDarkMode = subscribeDarkMode(() => {
      clearPaletteCache();
      themeRevision += 1;
      themeListeners.forEach((notify) => notify());
    });
  }

  return () => {
    themeListeners.delete(listener);
    if (!themeListeners.size) {
      unsubscribeDarkMode?.();
      unsubscribeDarkMode = null;
    }
  };
};

const getThemeRevision = () => themeRevision;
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
    subscribeTheme,
    getThemeRevision,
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
