/**
 * [INPUT]: React forwardRef, cn from ../utils
 * [OUTPUT]: SoftPanel component and SoftPanelProps type
 * [POS]: packages/laper-design/src/primitives/SoftPanel.tsx — highest-surface-tier window panel with hairline border and no shadow
 * [PROTOCOL]: Update this header on change.
 */

import type * as React from 'react';
import { forwardRef } from 'react';
import { cn } from '../utils';

export type SoftPanelProps = React.HTMLAttributes<HTMLDivElement>;

export const SoftPanel = forwardRef<HTMLDivElement, SoftPanelProps>(
  function SoftPanel({ className, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-window border border-hairline bg-panel',
          className,
        )}
        {...rest}
      />
    );
  },
);

export default SoftPanel;
