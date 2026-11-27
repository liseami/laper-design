/**
 * [INPUT]: Badge from ./badge
 * [OUTPUT]: CountBadge component and CountBadgeProps type
 * [POS]: packages/laper-design/src/primitives/CountBadge.tsx — solid high-contrast tabular counter badge for sidebar rows
 * [PROTOCOL]: Update this header on change.
 */

import { Badge } from './badge';

export interface CountBadgeProps {
  /** Finite numeric value; null/undefined/NaN renders nothing */
  count: number | string | null | undefined;
  className?: string;
}

export function CountBadge({ count, className }: CountBadgeProps) {
  const normalized = Number(count);
  if (count == null || !Number.isFinite(normalized)) return null;
  return (
    <Badge
      aria-hidden="true"
      size="small"
      className={
        className
          ? `h-[18px] min-w-[18px] shrink-0 bg-foreground px-1.5 text-xs font-normal font-number leading-none text-background tabular-nums shadow-sm ${className}`
          : 'h-[18px] min-w-[18px] shrink-0 bg-foreground px-1.5 text-xs font-normal font-number leading-none text-background tabular-nums shadow-sm'
      }
    >
      {normalized}
    </Badge>
  );
}

export default CountBadge;
