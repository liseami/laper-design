/**
 * [INPUT]: document.documentElement.classList, MutationObserver (SSR-safe)
 * [OUTPUT]: isDarkMode(), subscribeDarkMode(listener)
 * [POS]: packages/laper-design/src/utils/darkMode.ts — single observer for `html.dark` class changes.
 * [PROTOCOL]: Update this header on change.
 */

type DarkModeListener = (isDark: boolean) => void;

const listeners = new Set<DarkModeListener>();
let observer: MutationObserver | null = null;
let lastDark = false;

export const isDarkMode = (): boolean =>
  typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

const handleMutation = () => {
  const next = isDarkMode();
  if (next === lastDark) return;
  lastDark = next;
  for (const listener of [...listeners]) {
    try {
      listener(next);
    } catch {
      // Isolate listener failure so other subscribers still receive updates
    }
  }
};

const ensureObserver = () => {
  if (observer || typeof document === 'undefined' || typeof MutationObserver === 'undefined') {
    return;
  }
  lastDark = isDarkMode();
  observer = new MutationObserver(handleMutation);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
};

export const subscribeDarkMode = (listener: DarkModeListener): (() => void) => {
  ensureObserver();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && observer) {
      observer.disconnect();
      observer = null;
    }
  };
};
