/**
 * [INPUT]: React forwardRef, cn from ../../utils, Tip & TooltipProvider from ../tooltip, InlineLoading from ../Loading, co-located ./NavRail.css
 * [OUTPUT]: NavRail, NavRailGroup, NavRailButton, NavRailSlot, NAV_RAIL_TIP_OFFSET, and prop/icon types
 * [POS]: packages/laper-design/src/primitives/NavRail/index.tsx — fixed-width vertical icon navigation rail with ink-pill tooltips
 * [PROTOCOL]: Update this header on change.
 */

import type * as React from 'react';
import { forwardRef } from 'react';
import { cn } from '../../utils';
import { Tip, TooltipProvider } from '../tooltip';
import { InlineLoading } from '../Loading';
import './NavRail.css';

const ICON_SIZE = 20;

export const NAV_RAIL_TIP_OFFSET = 12;

const TIP_DELAY_MS = 300;
const TIP_SKIP_MS = 500;

export interface NavRailProps extends React.HTMLAttributes<HTMLElement> {
  head?: React.ReactNode;
  foot?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function NavRail({
  head,
  foot,
  children,
  className,
  ...rest
}: NavRailProps) {
  return (
    <TooltipProvider
      delayDuration={TIP_DELAY_MS}
      skipDelayDuration={TIP_SKIP_MS}
      disableHoverableContent
    >
      <nav
        {...rest}
        data-panel="sidebar"
        className={cn('laper-nav-rail', className)}
      >
        <div className="laper-nav-rail__head">{head}</div>
        <div className="laper-nav-rail__middle">{children}</div>
        <div className="laper-nav-rail__foot">{foot}</div>
      </nav>
    </TooltipProvider>
  );
}

export function NavRailGroup({
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('laper-nav-rail-group', className)} {...rest} />;
}

export type NavRailIcon = React.ComponentType<{
  size?: number | string;
  color?: string;
  strokeWidth?: number;
  className?: string;
}>;

export interface NavRailButtonProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'onClick' | 'children'
  > {
  icon: NavRailIcon;
  label: string;
  hint?: React.ReactNode;
  active?: boolean;
  loading?: boolean;
  disabled?: boolean;
  tip?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  className?: string;
}

export const NavRailButton = forwardRef<HTMLButtonElement, NavRailButtonProps>(
  function NavRailButton(
    {
      icon: Icon,
      label,
      hint,
      active = false,
      loading = false,
      disabled = false,
      tip = true,
      onClick,
      className,
      type = 'button',
      ...rest
    },
    ref,
  ) {
    const hintText =
      typeof hint === 'string' || typeof hint === 'number'
        ? String(hint)
        : null;
    const tipLabel =
      hint == null ? (
        label
      ) : (
        <span className="flex items-center gap-2">
          {label}
          <span className="opacity-60 tabular-nums">{hint}</span>
        </span>
      );

    return (
      <Tip
        side="right"
        tone="ink"
        offset={NAV_RAIL_TIP_OFFSET}
        label={tipLabel}
        disabled={!tip}
      >
        <button
          ref={ref}
          type={type}
          aria-label={hintText ? `${label} · ${hintText}` : label}
          aria-current={active ? 'page' : undefined}
          aria-busy={loading || undefined}
          data-active={active || undefined}
          data-loading={loading || undefined}
          disabled={disabled || loading}
          onClick={onClick}
          className={cn('laper-nav-rail-button', className)}
          {...rest}
        >
          <span className="laper-nav-rail-button__icon" aria-hidden>
            {loading ? (
              <InlineLoading size={ICON_SIZE} />
            ) : (
              <Icon size={ICON_SIZE} strokeWidth={1.75} color="currentColor" />
            )}
          </span>
        </button>
      </Tip>
    );
  },
);

export const NavRailSlot = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function NavRailSlot({ className, ...rest }, ref) {
  return (
    <div ref={ref} className={cn('laper-nav-rail-slot', className)} {...rest} />
  );
});

export default NavRail;
