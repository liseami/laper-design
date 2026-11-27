/**
 * [INPUT]: React, framer-motion, @radix-ui/react-slot, RENDER_CAPS/cn from ../../utils, local Button sublayers
 * [OUTPUT]: Button component and ButtonProps / ButtonVariant / ButtonSize / PrismaticPalette types
 * [POS]: packages/laper-design/src/primitives/Button/Button.tsx — core tactile button with Promise auto-loading, emphasis lighting, href/asChild/linkComponent support
 * [PROTOCOL]: Update this header on change.
 */

import React, { useState, useMemo, useCallback, memo, forwardRef } from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import { Slot } from '@radix-ui/react-slot';
import { cn, RENDER_CAPS } from '../../utils';
import {
  DESIGN_CONSTANTS,
  SIZE_CONFIG,
  PADDING_CONFIG,
  ICON_SIZE_MAP,
  VARIANT_STYLES,
  GLOW_COLORS,
  EMPHASIS_TOKENS,
  emphasisStyle,
} from './constants';
import ShinyLoadingEffect from './ShinyLoadingEffect';
import EmphasisEffect from './EmphasisEffect';
import PrismaticEffect from './PrismaticEffect';
import ButtonContent from './ButtonContent';

const CSS_PRESS_MOTION =
  'hover:[transform:scale(var(--btn-hover-scale))] active:[transform:scale(var(--btn-tap-scale))]';
const CSS_PRESS_VARS: Record<string, string | number> = {
  '--btn-hover-scale': DESIGN_CONSTANTS.HOVER_SCALE,
  '--btn-tap-scale': DESIGN_CONSTANTS.TAP_SCALE,
};

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'outline'
  | 'icon'
  | 'selected'
  | 'danger'
  | 'prismatic'
  | 'dashed'
  | 'info'
  | 'warning'
  | 'ink';

export type ButtonSize = 'small' | 'medium' | 'large';

export interface PrismaticPalette {
  gradient?: string;
  colors?: readonly string[];
  glow?: string;
}

export interface ButtonProps
  extends Omit<React.HTMLAttributes<HTMLElement>, 'onClick'> {
  children?: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  /** Custom icon view (e.g. miniature canvas or badge), takes precedence over leftIcon */
  customIcon?: React.ReactNode;
  active?: boolean;
  /** Click callback; returning a Promise automatically manages internal loading state */
  onClick?: (event: React.MouseEvent<HTMLElement>) => unknown;
  disabled?: boolean;
  loading?: boolean;
  /** Render as Radix UI trigger without intercepting click with internal Promise wrapper */
  asTrigger?: boolean;
  /** Merge styles & handlers directly onto single child element via Radix Slot */
  asChild?: boolean;
  type?: 'button' | 'submit' | 'reset';
  prismaticTheme?: string;
  prismaticPalette?: PrismaticPalette;
  /** Optional polymorphic router link component (e.g. React Router or Next.js Link) */
  linkComponent?: React.ElementType;
  /** Destination passed to linkComponent (or treated as href when linkComponent is omitted) */
  to?: string;
  /** Native anchor URL */
  href?: string;
  /** Open anchor in a new tab with rel="noopener noreferrer" */
  external?: boolean;
  target?: string;
  rel?: string;
  /** Use pure CSS hover/tap scale in large virtualized lists to avoid per-item framer gesture overhead */
  inList?: boolean;
}

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    value !== null &&
    (typeof value === 'object' || typeof value === 'function') &&
    'then' in value &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}

const Button = memo(
  forwardRef<HTMLElement, ButtonProps>(
    (
      {
        children,
        variant = 'primary',
        size = 'small',
        leftIcon,
        rightIcon,
        customIcon,
        className = '',
        onClick,
        disabled = false,
        loading: externalLoading = false,
        asTrigger = false,
        asChild = false,
        type = 'button',
        prismaticTheme = 'green',
        prismaticPalette,
        linkComponent,
        to,
        href,
        external = false,
        target,
        rel,
        inList = false,
        style,
        ...props
      },
      ref,
    ) => {
      const [isShaking, setIsShaking] = useState(false);
      const [internalLoading, setInternalLoading] = useState(false);

      const effectiveVariant: ButtonVariant =
        !RENDER_CAPS.allowWebGLPrismatic && variant === 'prismatic'
          ? 'primary'
          : variant;
      const isPrismatic = effectiveVariant === 'prismatic';
      const isEmphasis = effectiveVariant in EMPHASIS_TOKENS;
      const [isHovered, setIsHovered] = useState(false);
      const [mousePosition, setMousePosition] = useState({ x: 0.5, y: 0.5 });

      const isLoading = externalLoading || internalLoading;
      const isDisabled = disabled || isLoading;
      const shouldReduceMotion = useReducedMotion();
      const hasPressMotion =
        (isEmphasis || isPrismatic) && !isDisabled && !shouldReduceMotion;
      const useCustomLink = Boolean(linkComponent && (to || href));
      const cssPressMotion = (inList || useCustomLink) && hasPressMotion;

      const handleClick = useCallback(
        async (e: React.MouseEvent<HTMLElement>) => {
          if (isDisabled) {
            if (disabled && !isLoading) {
              setIsShaking(true);
              setTimeout(() => setIsShaking(false), DESIGN_CONSTANTS.SHAKE_DURATION);
            }
            return;
          }

          if (!onClick) return;

          const result = onClick(e);
          if (isPromiseLike(result)) {
            setInternalLoading(true);
            try {
              await result;
            } catch (error) {
              console.error('[Button] Promise rejected:', error);
            } finally {
              setInternalLoading(false);
            }
          }
        },
        [isDisabled, disabled, isLoading, onClick],
      );

      const handleMouseMove = useCallback(
        (e: React.MouseEvent<HTMLElement>) => {
          if (!isPrismatic) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width;
          const y = (e.clientY - rect.top) / rect.height;
          setMousePosition({ x, y });
        },
        [isPrismatic],
      );

      const specularHighlight = useMemo(() => {
        if (!isPrismatic) return { x: '50%', y: '50%' };
        return {
          x: `${mousePosition.x * 100}%`,
          y: `${mousePosition.y * 100}%`,
        };
      }, [isPrismatic, mousePosition.x, mousePosition.y]);

      const isIconOnly = !children && Boolean(leftIcon || rightIcon);
      const getPaddingClasses = useCallback(() => {
        const padding = PADDING_CONFIG[size] || PADDING_CONFIG.medium;
        if (isIconOnly) return padding.withBothIcons;
        if (leftIcon && rightIcon) return padding.withBothIcons;
        if (leftIcon) return padding.withLeftIcon;
        if (rightIcon) return padding.withRightIcon;
        return padding.base;
      }, [size, leftIcon, rightIcon, isIconOnly]);

      const renderIcon = useCallback(
        (iconElement: React.ReactNode) => {
          if (!iconElement) return null;
          const iconSizeClass = ICON_SIZE_MAP[size];

          if (React.isValidElement<{ className?: string; 'aria-hidden'?: boolean }>(iconElement)) {
            return React.cloneElement(iconElement, {
              className: cn(iconSizeClass, iconElement.props.className),
              'aria-hidden': true,
            });
          }
          return iconElement;
        },
        [size],
      );

      const enablePrismatic = isPrismatic;

      const buttonClasses = useMemo(() => {
        const baseClasses = `inline-flex items-center justify-center transition-[background-color,box-shadow,transform,color,border-color] duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
          isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'
        }`;

        const sizeClasses = SIZE_CONFIG[size];
        const sizeClass =
          effectiveVariant !== 'icon'
            ? `${sizeClasses.height} ${sizeClasses.gap} ${sizeClasses.text} ${sizeClasses.weight}`
            : '';

        const paddingClass =
          effectiveVariant !== 'icon' ? getPaddingClasses() : '';

        return `${baseClasses} ${sizeClass} ${paddingClass} ${VARIANT_STYLES[effectiveVariant]} rounded-2xl ${
          cssPressMotion ? CSS_PRESS_MOTION : ''
        } ${
          isShaking && !shouldReduceMotion ? 'animate-shake' : ''
        } ${className}`.trim();
      }, [
        effectiveVariant,
        size,
        isDisabled,
        isShaking,
        className,
        getPaddingClasses,
        shouldReduceMotion,
        cssPressMotion,
      ]);

      const motionProps = useMemo((): Pick<
        HTMLMotionProps<'button'>,
        'whileHover' | 'whileTap' | 'transition'
      > => {
        if (!hasPressMotion || cssPressMotion) {
          return {};
        }

        return {
          whileHover: {
            scale: DESIGN_CONSTANTS.HOVER_SCALE,
            ...(isPrismatic
              ? { boxShadow: `0 4px 16px ${GLOW_COLORS.prismatic}` }
              : {}),
          },
          whileTap: { scale: DESIGN_CONSTANTS.TAP_SCALE },
          transition: {
            type: 'spring',
            stiffness: DESIGN_CONSTANTS.SPRING_STIFFNESS,
            damping: DESIGN_CONSTANTS.SPRING_DAMPING,
          },
        };
      }, [hasPressMotion, cssPressMotion, isPrismatic]);

      const needsMouseTracking = enablePrismatic;
      const emphasisVars = isEmphasis
        ? emphasisStyle(effectiveVariant)
        : undefined;

      const resolvedHref = href ?? (!linkComponent ? to : undefined);
      const isAnchor = !useCustomLink && Boolean(resolvedHref);
      const navDisabled = (useCustomLink || isAnchor) && isDisabled;

      const mergedStyle: React.CSSProperties = {
        ...emphasisVars,
        ...(cssPressMotion ? CSS_PRESS_VARS : undefined),
        ...style,
        ...(navDisabled ? { pointerEvents: 'none' } : undefined),
      };

      const resolvedClick = asTrigger ? onClick : handleClick;

      if (asChild) {
        return (
          <Slot
            ref={ref}
            className={buttonClasses}
            onClick={resolvedClick}
            style={mergedStyle}
            {...props}
          >
            {children}
          </Slot>
        );
      }

      const layers = (
        <>
          {isEmphasis && <EmphasisEffect />}
          {isLoading && <ShinyLoadingEffect />}
          {enablePrismatic && (
            <PrismaticEffect
              isLoading={isLoading}
              isHovered={isHovered}
              specularHighlight={specularHighlight}
              theme={prismaticTheme}
              palette={prismaticPalette}
            />
          )}
          <ButtonContent
            isLoading={isLoading}
            leftIcon={leftIcon}
            rightIcon={rightIcon}
            customIcon={customIcon}
            size={size}
            renderIcon={renderIcon}
          >
            {children}
          </ButtonContent>
        </>
      );

      if (useCustomLink && linkComponent) {
        const LinkComp = linkComponent;
        return (
          <LinkComp
            ref={ref}
            to={to}
            href={href}
            className={buttonClasses}
            onClick={resolvedClick}
            onMouseMove={needsMouseTracking ? handleMouseMove : undefined}
            onMouseEnter={
              needsMouseTracking ? () => setIsHovered(true) : undefined
            }
            onMouseLeave={
              needsMouseTracking ? () => setIsHovered(false) : undefined
            }
            aria-disabled={navDisabled || undefined}
            tabIndex={navDisabled ? -1 : props.tabIndex}
            {...props}
            style={mergedStyle}
          >
            {layers}
          </LinkComp>
        );
      }

      if (isAnchor && resolvedHref) {
        return (
          <motion.a
            ref={ref as React.Ref<HTMLAnchorElement>}
            href={resolvedHref}
            target={target ?? (external ? '_blank' : undefined)}
            rel={rel ?? (external ? 'noopener noreferrer' : undefined)}
            className={buttonClasses}
            onClick={resolvedClick}
            onMouseMove={needsMouseTracking ? handleMouseMove : undefined}
            onMouseEnter={
              needsMouseTracking ? () => setIsHovered(true) : undefined
            }
            onMouseLeave={
              needsMouseTracking ? () => setIsHovered(false) : undefined
            }
            aria-disabled={navDisabled || undefined}
            tabIndex={navDisabled ? -1 : props.tabIndex}
            whileHover={motionProps.whileHover}
            whileTap={motionProps.whileTap}
            transition={motionProps.transition}
            {...(props as HTMLMotionProps<'a'>)}
            style={mergedStyle}
          >
            {layers}
          </motion.a>
        );
      }

      return (
        <motion.button
          ref={ref as React.Ref<HTMLButtonElement>}
          type={type}
          className={buttonClasses}
          onClick={resolvedClick}
          onMouseMove={needsMouseTracking ? handleMouseMove : undefined}
          onMouseEnter={
            needsMouseTracking ? () => setIsHovered(true) : undefined
          }
          onMouseLeave={
            needsMouseTracking ? () => setIsHovered(false) : undefined
          }
          whileHover={motionProps.whileHover}
          whileTap={motionProps.whileTap}
          transition={motionProps.transition}
          {...(props as HTMLMotionProps<'button'>)}
          style={mergedStyle}
        >
          {layers}
        </motion.button>
      );
    },
  ),
);

Button.displayName = 'Button';

export default Button;
