/**
 * [INPUT]: React and cn from ../../utils
 * [OUTPUT]: ValuePill inline semantic value badge, ValuePillTone, ValuePillProps
 * [POS]: packages/laper-design/src/signature/ValuePill/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { cn } from '../../utils';

export type ValuePillTone = 'neutral' | 'success' | 'warning' | 'danger' | 'primary';

const TONE_CLASS: Record<ValuePillTone, string> = {
  neutral: 'bg-muted text-muted-foreground ring-hairline',
  success: 'bg-success/10 text-success ring-success/30',
  warning: 'bg-warning/10 text-warning ring-warning/30',
  danger: 'bg-destructive/10 text-destructive ring-destructive/30',
  primary: 'bg-primary/10 text-primary ring-primary/30',
};

export interface ValuePillProps {
  children: React.ReactNode;
  tone?: ValuePillTone;
  className?: string;
}

export const ValuePill = ({ children, tone = 'neutral', className }: ValuePillProps) => (
  <span
    className={cn(
      'mx-0.5 inline-flex items-center rounded-full px-1.5 align-middle text-sm font-medium ring-1',
      TONE_CLASS[tone],
      className,
    )}
  >
    {children}
  </span>
);

export default ValuePill;
