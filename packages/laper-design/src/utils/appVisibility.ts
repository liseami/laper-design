/**
 * [INPUT]: Browser document.visibilityState (SSR-safe)
 * [OUTPUT]: isAppVisible(), subscribeAppVisibility(listener)
 * [POS]: packages/laper-design/src/utils/appVisibility.ts — tab visibility gate for shared animations.
 * [PROTOCOL]: Update this header on change.
 */

type VisibilityListener = (visible: boolean) => void;

const listeners = new Set<VisibilityListener>();
let installed = false;
let lastEmitted = true;

export const isAppVisible = (): boolean =>
  typeof document === 'undefined' || document.visibilityState === 'visible';

const emit = () => {
  const visible = isAppVisible();
  if (visible === lastEmitted) return;
  lastEmitted = visible;
  listeners.forEach((listener) => listener(visible));
};

const install = () => {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  lastEmitted = isAppVisible();
  document.addEventListener('visibilitychange', emit);
};

export const subscribeAppVisibility = (listener: VisibilityListener): (() => void) => {
  install();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
