/**
 * [INPUT]: React memo and cn from ../../utils
 * [OUTPUT]: CuteTag opaque h-6 pill badge and CuteTagProps
 * [POS]: packages/laper-design/src/signature/CuteTag/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import React from 'react';
import { cn } from '../../utils';

export interface CuteTagProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  isNumber?: boolean;
}

export const CuteTag = React.memo(({ children, isNumber = false, className, style, ...rest }: CuteTagProps) => (
  <div
    style={style}
    className={cn('h-6 inline-flex items-center px-1.5 rounded-full bg-background border border-border/80 shadow-glass', className)}
    {...rest}
  >
    <span className={cn('leading-none text-foreground text-xs inline-flex items-center gap-1.5', isNumber && 'font-number')}>
      {children}
    </span>
  </div>
));

CuteTag.displayName = 'CuteTag';

export default CuteTag;
