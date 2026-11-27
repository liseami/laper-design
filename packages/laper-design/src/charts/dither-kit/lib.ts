/**
 * [INPUT]: ../../utils (cn)
 * [OUTPUT]: cn className combiner + isDevRuntime check for bundler-agnostic dev warnings
 * [POS]: packages/laper-design/src/charts/dither-kit/lib.ts
 * [PROTOCOL]: Update this header on change.
 */

export { cn } from '../../utils';

export function isDevRuntime(): boolean {
  if (typeof globalThis === 'undefined') return false;
  const proc = (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process;
  return proc?.env?.NODE_ENV !== 'production';
}
