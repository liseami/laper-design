/**
 * [INPUT]: React, framer-motion (layout FLIP), SPRING.layoutSpring from ../../motion, .stagger-item classes from styles/animations.css
 * [OUTPUT]: AnimatedList, AnimatedListItem, AnimatedListVariant, AnimatedListProps, AnimatedListItemProps
 * [POS]: packages/laper-design/src/signature/AnimatedList/index.tsx — decoupled from WebGL Dust; exposes optional onRegisterScope hook for external FLIP/dissolve engines
 * [PROTOCOL]: Update this header on change.
 */

import React, { useEffect, useRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { SPRING } from '../../motion';

const LAYOUT_ANIMATION_THRESHOLD = 24;

const VARIANTS: ReadonlySet<AnimatedListVariant> = new Set([
  'cards',
  'reel',
  'list',
  'grid',
  'slide',
  'settle',
  'fade',
]);

export type AnimatedListVariant = 'cards' | 'reel' | 'list' | 'grid' | 'slide' | 'settle' | 'fade';

export interface AnimatedListProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AnimatedListVariant;
  delayStep?: number;
  layoutThreshold?: number;
  /** Optional external dissolve/FLIP scope name; disables framer layout when provided */
  dustScope?: string;
  /** Optional registration callback for external list-dissolve engines (e.g. WebGL Dust) */
  onRegisterScope?: (scope: string, container: HTMLDivElement | null) => (() => void) | void;
  containerProps?: React.HTMLAttributes<HTMLDivElement>;
}

export interface AnimatedListItemProps extends React.HTMLAttributes<HTMLDivElement> {
  index?: number;
  staggerIndex?: number;
  variant?: AnimatedListVariant;
  delayStep?: number;
  enableLayoutAnimation?: boolean;
  dustKey?: string | number;
}

export const AnimatedListItem = ({
  children,
  index = 0,
  staggerIndex,
  variant = 'list',
  delayStep = 0.05,
  className = '',
  enableLayoutAnimation = true,
  dustKey,
  style,
  ...restProps
}: AnimatedListItemProps) => {
  const dustAttr = dustKey != null ? { 'data-dust-key': String(dustKey) } : {};
  const safeVariant = VARIANTS.has(variant) ? variant : 'fade';
  const i = staggerIndex ?? index;

  const inner = (
    <div
      className={`stagger-item stagger-item--${safeVariant}`}
      style={{ '--stagger-i': i, '--stagger-step': `${Math.round(delayStep * 1000)}ms` } as React.CSSProperties}
    >
      {children}
    </div>
  );

  if (!enableLayoutAnimation) {
    return (
      <div className={className} style={style} {...dustAttr} {...restProps}>
        {inner}
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      style={style}
      layout
      transition={{ layout: SPRING.layoutSpring }}
      {...dustAttr}
      {...(restProps as HTMLMotionProps<'div'>)}
    >
      {inner}
    </motion.div>
  );
};

const AnimatedListBase = ({
  children,
  variant = 'list',
  delayStep = 0.05,
  layoutThreshold = LAYOUT_ANIMATION_THRESHOLD,
  className = '',
  containerProps = {},
  dustScope,
  onRegisterScope,
  ...rest
}: AnimatedListProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dustScope || !onRegisterScope) return undefined;
    const cleanup = onRegisterScope(dustScope, containerRef.current);
    return () => {
      if (typeof cleanup === 'function') cleanup();
    };
  }, [dustScope, onRegisterScope]);

  const childArray = React.Children.toArray(children);
  const itemCount = childArray.filter(
    (c) => React.isValidElement(c) && c.type === AnimatedListItem,
  ).length;
  const withLayout = !dustScope && itemCount <= layoutThreshold;

  let itemIndex = 0;
  return (
    <div
      ref={containerRef}
      data-dust-scope={dustScope || undefined}
      className={className}
      {...rest}
      {...containerProps}
    >
      {childArray.map((child, index) => {
        if (React.isValidElement<AnimatedListItemProps>(child) && child.type === AnimatedListItem) {
          const staggerIndex = itemIndex++;
          return React.cloneElement(child, {
            variant: child.props.variant ?? variant,
            delayStep,
            staggerIndex,
            enableLayoutAnimation: child.props.enableLayoutAnimation ?? withLayout,
            key: child.key ?? `animated-item-${index}`,
          });
        }
        return child;
      })}
    </div>
  );
};

export const AnimatedList = Object.assign(AnimatedListBase, {
  Item: AnimatedListItem,
});

export default AnimatedList;
