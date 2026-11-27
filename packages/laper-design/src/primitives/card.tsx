/**
 * [INPUT]: React, class-variance-authority, cn from ../utils
 * [OUTPUT]: Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent, CardProps
 * [POS]: packages/laper-design/src/primitives/card.tsx — multi-variant card container with composable subcomponents
 * [PROTOCOL]: Update this header on change.
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils';

const cardVariants = cva(
  'rounded-lg overflow-hidden relative transition-[box-shadow,transform,background-color,border-color] duration-200',
  {
    variants: {
      variant: {
        default: 'bg-muted border border-border',
        elevated: 'bg-background shadow-card',
        outlined: 'bg-transparent border border-border',
        filled: 'bg-muted',
        overlay: 'bg-muted border border-border',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {
  padding?: boolean;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  hoverable?: boolean;
  clickable?: boolean;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant,
      padding = true,
      header,
      footer,
      hoverable = false,
      clickable = false,
      onClick,
      children,
      ...props
    },
    ref,
  ) => {
    const interactiveClasses =
      hoverable || clickable
        ? `${clickable ? 'cursor-pointer' : ''} hover:shadow-dropdown hover:-translate-y-0.5`
        : '';

    const paddingClass = padding ? 'p-4' : '';

    return (
      <div
        ref={ref}
        className={cn(cardVariants({ variant }), interactiveClasses, className)}
        onClick={clickable ? onClick : undefined}
        {...props}
      >
        {header && (
          <div
            className={cn(
              paddingClass,
              'border-b border-border font-semibold text-base text-foreground',
            )}
          >
            {header}
          </div>
        )}

        <div className={cn(paddingClass, 'text-foreground')}>{children}</div>

        {footer && (
          <div
            className={cn(
              paddingClass,
              'border-t border-border text-muted-foreground',
            )}
          >
            {footer}
          </div>
        )}
      </div>
    );
  },
);
Card.displayName = 'Card';

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex flex-col space-y-1.5 p-6', className)}
    {...props}
  />
));
CardHeader.displayName = 'CardHeader';

const CardTitle = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('font-semibold leading-none tracking-tight', className)}
    {...props}
  />
));
CardTitle.displayName = 'CardTitle';

const CardDescription = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
));
CardDescription.displayName = 'CardDescription';

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('p-6 pt-0', className)} {...props} />
));
CardContent.displayName = 'CardContent';

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex items-center p-6 pt-0', className)}
    {...props}
  />
));
CardFooter.displayName = 'CardFooter';

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };
