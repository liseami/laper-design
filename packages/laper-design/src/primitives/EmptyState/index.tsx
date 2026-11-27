/**
 * [INPUT]: React ReactNode, co-located ./empty-state.css (.laper-empty entrance)
 * [OUTPUT]: EmptyState component and EmptyStateProps / EmptyStateSize types
 * [POS]: packages/laper-design/src/primitives/EmptyState/index.tsx — clean empty-state layout accepting custom illustration or icon slots
 * [PROTOCOL]: Update this header on change.
 */

import type { ReactNode } from 'react';
import { cn } from '../../utils';
import './empty-state.css';

const SIZES = {
  md: {
    shell: 'gap-3 px-6 py-10',
    illustration: 'w-64 max-w-full',
    iconBox: 'h-12 w-12 rounded-2xl',
    title: 'text-lg',
    body: 'max-w-80',
  },
  sm: {
    shell: 'gap-2 px-4 py-6',
    illustration: 'w-44 max-w-full',
    iconBox: 'h-10 w-10 rounded-xl',
    title: 'text-base',
    body: 'max-w-64',
  },
} as const;

export type EmptyStateSize = keyof typeof SIZES;

export interface EmptyStateProps {
  /** Custom artwork or illustration slot */
  illustration?: ReactNode;
  /** Compact icon fallback rendered inside a muted squircle container when illustration is omitted */
  icon?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  size?: EmptyStateSize;
  className?: string;
}

export function EmptyState({
  illustration,
  icon,
  title,
  description,
  action = null,
  size = 'md',
  className = '',
}: EmptyStateProps) {
  const s = SIZES[size] ?? SIZES.md;

  return (
    <div
      role="status"
      className={cn(
        'laper-empty flex w-full flex-col items-center justify-center text-center',
        s.shell,
        className,
      )}
    >
      {illustration ? (
        <div
          className={cn(
            'flex shrink-0 items-center justify-center',
            s.illustration,
          )}
        >
          {illustration}
        </div>
      ) : icon ? (
        <div
          className={cn(
            'flex shrink-0 items-center justify-center border border-border/60 bg-muted text-muted-foreground',
            s.iconBox,
          )}
        >
          {icon}
        </div>
      ) : null}

      {title && (
        <div className={cn(s.title, 'font-medium text-foreground')}>
          {title}
        </div>
      )}
      {description && (
        <p className={cn(s.body, 'text-sm leading-relaxed text-muted-foreground')}>
          {description}
        </p>
      )}
      {action && <div className="mt-1 flex items-center gap-2">{action}</div>}
    </div>
  );
}

export default EmptyState;
