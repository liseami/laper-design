/**
 * [INPUT]: React, StatusDot from ../primitives, cn from ../utils
 * [OUTPUT]: CardEars equal-width folder-tab header strip with concave bottom fillets, CardEarsFace, CardEarsProps
 * [POS]: packages/laper-design/src/signature/CardEars.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { StatusDot } from '../primitives';
import { cn } from '../utils';

export interface CardEarsFace {
  key: string;
  /** Visible tab label */
  label?: React.ReactNode;
  /** Fallback label key when label is not provided */
  labelKey?: string;
}

export interface CardEarsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  faces: CardEarsFace[];
  activeFace?: string;
  onSelect: (key: string) => void;
  doneFaces: ReadonlySet<string>;
  generatingFaces?: ReadonlySet<string>;
  shimmer?: { key?: string; nonce?: number } | null;
  /** Optional label map keyed by face.key or face.labelKey */
  labels?: Record<string, React.ReactNode>;
}

export function CardEars({
  faces,
  activeFace,
  onSelect,
  doneFaces,
  generatingFaces,
  shimmer,
  labels,
  className,
  onMouseDown,
  ...rest
}: CardEarsProps) {
  const lastIndex = faces.length - 1;
  return (
    <div
      className={cn('relative z-20 flex items-end', className)}
      data-no-drag="true"
      onMouseDown={(e) => {
        e.stopPropagation();
        onMouseDown?.(e);
      }}
      {...rest}
    >
      {faces.map((face, index) => {
        const isActive = activeFace === face.key;
        const isFirst = index === 0;
        const isLast = index === lastIndex;
        const done = doneFaces.has(face.key);
        const faceLabel =
          face.label ??
          labels?.[face.key] ??
          (face.labelKey ? labels?.[face.labelKey] : undefined) ??
          face.labelKey ??
          face.key;

        return (
          <div
            key={face.key}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(face.key);
            }}
            onMouseDown={(e) => e.stopPropagation()}
            className="relative flex-1 flex cursor-pointer select-none"
          >
            <div
              className={cn(
                'group relative w-full flex items-center justify-start gap-1.5 px-2.5 text-sm font-medium transition-colors duration-200 border border-b-0',
                isActive
                  ? 'bg-background text-foreground z-20 border-border/50'
                  : 'bg-muted/80 text-muted-foreground hover:text-foreground hover:bg-muted z-10 border-transparent',
              )}
              style={{
                borderRadius: '12px 12px 0 0',
                marginBottom: '-1px',
                paddingTop: '9px',
                paddingBottom: '10px',
              }}
            >
              <StatusDot state={generatingFaces?.has(face.key) ? 'generating' : done ? 'done' : 'idle'} />
              <span
                key={shimmer?.key === face.key ? `sh-${shimmer.nonce}` : 'n'}
                className={cn('whitespace-nowrap', shimmer?.key === face.key && 'ear-text-shimmer')}
              >
                {faceLabel}
              </span>

              {isActive && !isFirst && (
                <svg className="absolute -left-2 bottom-0 text-background" width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
                  <path d="M8 8 L8 0 Q8 8 0 8 Z" fill="currentColor" />
                </svg>
              )}
              {isActive && !isLast && (
                <svg className="absolute -right-2 bottom-0 text-background" width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
                  <path d="M0 8 L0 0 Q0 8 8 8 Z" fill="currentColor" />
                </svg>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default CardEars;
