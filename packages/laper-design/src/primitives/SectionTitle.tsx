/**
 * [INPUT]: React, cn from ../utils
 * [OUTPUT]: SectionTitle component and SectionTitleProps type
 * [POS]: packages/laper-design/src/primitives/SectionTitle.tsx — muted group heading with optional right-aligned accessory slot
 * [PROTOCOL]: Update this header on change.
 */

import React from 'react';
import { cn } from '../utils';

export interface SectionTitleProps {
  children?: React.ReactNode;
  accessory?: React.ReactNode;
  className?: string;
}

const SectionTitle = ({
  children,
  accessory,
  className,
}: SectionTitleProps) => (
  <div className={cn('flex items-center justify-between gap-2', className)}>
    <span className="min-w-0 truncate text-sm font-medium text-muted-foreground/60">
      {children}
    </span>
    {accessory && <div className="shrink-0">{accessory}</div>}
  </div>
);

export { SectionTitle };
export default SectionTitle;
