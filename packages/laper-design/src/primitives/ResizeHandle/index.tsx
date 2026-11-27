/**
 * [INPUT]: React, cn from ../../utils, useResizableWidth from ../../hooks, co-located ./ResizeHandle.css
 * [OUTPUT]: ResizeHandle component, ResizeHandleElementProps type, and useResizableWidth re-export
 * [POS]: packages/laper-design/src/primitives/ResizeHandle/index.tsx — column resize seam paired with useResizableWidth
 * [PROTOCOL]: Update this header on change.
 */

import type * as React from 'react';
import { cn } from '../../utils';
import './ResizeHandle.css';

export { useResizableWidth } from '../../hooks';

export interface ResizeHandleElementProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Highlights the center indicator line while dragging (pass isResizing from useResizableWidth) */
  active?: boolean;
  className?: string;
}

export function ResizeHandle({
  active = false,
  className,
  ...rest
}: ResizeHandleElementProps) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      tabIndex={0}
      data-active={active || undefined}
      className={cn('laper-resize-handle', className)}
      {...rest}
    />
  );
}

export default ResizeHandle;
