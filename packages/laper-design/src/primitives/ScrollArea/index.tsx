/**
 * [INPUT]: React, overlayscrollbars-react, overlayscrollbars CSS, co-located ./ScrollArea.css
 * [OUTPUT]: ScrollArea (and LaperScrollArea alias) component and ScrollAreaProps / LaperScrollAreaProps types
 * [POS]: packages/laper-design/src/primitives/ScrollArea/index.tsx — unified overlay scrollbar container
 * [PROTOCOL]: Update this header on change.
 */

import React, { useMemo } from 'react';
import {
  OverlayScrollbarsComponent,
  type OverlayScrollbarsComponentRef,
} from 'overlayscrollbars-react';
import type { EventListenerArgs, PartialOptions } from 'overlayscrollbars';
import 'overlayscrollbars/overlayscrollbars.css';
import './ScrollArea.css';

export interface ScrollAreaProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onScroll'> {
  options?: PartialOptions;
  autoHide?: 'never' | 'scroll' | 'leave' | 'move';
  theme?: 'dark' | 'light';
  hideHorizontal?: boolean;
  hideVertical?: boolean;
  onScroll?: (...args: EventListenerArgs['scroll']) => void;
  onInitialized?: (...args: EventListenerArgs['initialized']) => void;
}

export type LaperScrollAreaProps = ScrollAreaProps;

const ScrollArea = React.forwardRef<
  OverlayScrollbarsComponentRef<'div'>,
  ScrollAreaProps
>(function ScrollArea(
  {
    children,
    className,
    style,
    options: optionsProp,
    autoHide = 'leave',
    theme = 'dark',
    hideHorizontal = false,
    hideVertical = false,
    onScroll,
    onInitialized,
    ...rest
  },
  ref,
) {
  const themeClass = theme === 'light' ? 'os-theme-light' : 'os-theme-dark';

  const options = useMemo<PartialOptions>(
    () => ({
      ...optionsProp,
      scrollbars: {
        theme: themeClass,
        autoHide,
        autoHideDelay: 800,
        clickScroll: true,
        dragScroll: true,
        ...optionsProp?.scrollbars,
      },
      overflow: {
        x: hideHorizontal ? 'hidden' : 'scroll',
        y: hideVertical ? 'hidden' : 'scroll',
        ...optionsProp?.overflow,
      },
    }),
    [themeClass, autoHide, hideHorizontal, hideVertical, optionsProp],
  );

  const events = useMemo(() => {
    if (!onScroll && !onInitialized) return undefined;
    return {
      ...(onScroll ? { scroll: onScroll } : {}),
      ...(onInitialized ? { initialized: onInitialized } : {}),
    };
  }, [onScroll, onInitialized]);

  return (
    <OverlayScrollbarsComponent
      ref={ref}
      className={className}
      style={style}
      options={options}
      events={events}
      defer
      {...rest}
    >
      {children}
    </OverlayScrollbarsComponent>
  );
});

ScrollArea.displayName = 'ScrollArea';

export { ScrollArea, ScrollArea as LaperScrollArea };
export default ScrollArea;
