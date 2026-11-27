/**
 * [INPUT]: React, CSS token --panel-header-height
 * [OUTPUT]: PanelHeader, HeaderTitleWithCount, and prop types
 * [POS]: packages/laper-design/src/primitives/PanelHeader.tsx — three-slot panel header (title / centered slot / actions)
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';

export interface PanelHeaderProps {
  title?: React.ReactNode;
  center?: React.ReactNode;
  actions?: React.ReactNode;
  background?: string;
  noDivider?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const PanelHeader = ({
  title,
  center,
  actions,
  background,
  noDivider = false,
  className = '',
  style = {},
}: PanelHeaderProps) => (
  <div
    className={`relative flex-shrink-0 flex items-center h-(--panel-header-height) px-4 ${
      noDivider ? '' : 'border-b border-hairline'
    } ${className}`}
    style={{
      backgroundColor: background || 'transparent',
      ...style,
    }}
  >
    <div className="flex-shrink-0">
      {typeof title === 'string' ? (
        <h3 className="text-base font-normal m-0 text-foreground leading-none">
          {title}
        </h3>
      ) : (
        title
      )}
    </div>

    {center && (
      <div className="absolute left-1/2 transform -translate-x-1/2">
        {center}
      </div>
    )}

    {actions && (
      <div className="ml-auto flex items-center gap-0.5 [&>:not([data-icon-button])+*]:ml-1.5 [&>*+:not([data-icon-button])]:ml-1.5 [&:has(>[data-icon-button]:last-child)]:-mr-1.5">
        {actions}
      </div>
    )}
  </div>
);

export interface HeaderTitleWithCountProps {
  title?: React.ReactNode;
  count?: number;
}

export const HeaderTitleWithCount = ({
  title,
  count,
}: HeaderTitleWithCountProps) => (
  <div className="flex items-center gap-1.5">
    <h3 className="text-base font-normal text-foreground m-0">{title}</h3>
    <div className="bg-muted px-1.5 py-0.5 rounded text-base font-normal text-foreground">
      {count ?? 0}
    </div>
  </div>
);

export default PanelHeader;
