/**
 * [INPUT]: clsx, tailwind-merge
 * [OUTPUT]: cn(...inputs) — merges conditional class names and resolves Tailwind conflicts
 * [POS]: packages/laper-design/src/utils/cn.ts
 * [PROTOCOL]: Update this header on change.
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
