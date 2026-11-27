/**
 * [INPUT]: React
 * [OUTPUT]: Container component and ContainerProps type
 * [POS]: packages/laper-design/src/primitives/Container.tsx — responsive max-width container primitive
 * [PROTOCOL]: Update this header on change.
 */

import React from 'react';

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  maxWidth?: string | number;
  padding?: boolean;
  center?: boolean;
  fluid?: boolean;
}

const Container = ({
  maxWidth = '1920px',
  padding = true,
  center = false,
  fluid = false,
  className = '',
  style = {},
  children,
  ...props
}: ContainerProps) => {
  const containerClasses = [
    'w-full box-border',
    center ? 'mx-auto' : '',
    padding ? 'px-4' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const dynamicStyles: React.CSSProperties = {
    maxWidth: fluid ? '100%' : maxWidth,
    ...style,
  };

  return (
    <div className={containerClasses} style={dynamicStyles} {...props}>
      {children}
    </div>
  );
};

export { Container };
export default Container;
