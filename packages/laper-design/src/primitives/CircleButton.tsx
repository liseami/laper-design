/**
 * [INPUT]: React, framer-motion, SCALE and SPRING from ../motion
 * [OUTPUT]: CircleButton component and CircleButtonProps type
 * [POS]: packages/laper-design/src/primitives/CircleButton.tsx — circular icon button with loading spinner and active primary fill
 * [PROTOCOL]: Update this header on change.
 */

import React, { memo, useMemo } from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import { SCALE, SPRING } from '../motion';
import { cn } from '../utils';

export interface CircleButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children'> {
  icon?: React.ReactNode;
  loading?: boolean;
  active?: boolean;
}

const CircleButton = memo(
  ({
    icon,
    onClick,
    disabled = false,
    loading = false,
    className = '',
    title,
    active = false,
    type = 'button',
    'aria-label': ariaLabelProp,
    ...props
  }: CircleButtonProps) => {
    const isDisabled = disabled || loading;
    const shouldReduceMotion = useReducedMotion();
    const ariaLabel = ariaLabelProp ?? title;

    const renderIcon = () => {
      if (loading) {
        return (
          <motion.div
            className="w-4 h-4 xl:w-4.5 xl:h-4.5 border-2 border-foreground/30 border-t-foreground rounded-full"
            animate={shouldReduceMotion ? undefined : { rotate: 360 }}
            transition={
              shouldReduceMotion
                ? undefined
                : { duration: 1, repeat: Infinity, ease: 'linear' }
            }
          />
        );
      }

      if (
        React.isValidElement<{ className?: string; 'aria-hidden'?: boolean }>(
          icon,
        )
      ) {
        return React.cloneElement(icon, {
          className: cn(
            'w-4 h-4 xl:w-4.5 xl:h-4.5',
            active ? 'text-white' : 'text-foreground',
            icon.props.className,
          ),
          'aria-hidden': true,
        });
      }
      return icon;
    };

    const motionProps = useMemo(() => {
      if (isDisabled || shouldReduceMotion) return {};
      return {
        whileHover: { scale: SCALE.hover },
        whileTap: { scale: SCALE.tap },
        transition: SPRING.tap,
      };
    }, [isDisabled, shouldReduceMotion]);

    return (
      <motion.button
        type={type}
        onClick={isDisabled ? undefined : onClick}
        disabled={isDisabled}
        title={title}
        aria-label={ariaLabel}
        className={cn(
          'relative w-9 h-9 xl:w-10 xl:h-10 rounded-full flex items-center justify-center cursor-pointer',
          active
            ? 'bg-primary hover:bg-foreground'
            : 'bg-background hover:bg-muted border border-border',
          isDisabled && 'opacity-50 cursor-not-allowed',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
          className,
        )}
        {...motionProps}
        {...props}
      >
        <span className="relative z-10">{renderIcon()}</span>
      </motion.button>
    );
  },
);

CircleButton.displayName = 'CircleButton';

export { CircleButton };
export default CircleButton;
