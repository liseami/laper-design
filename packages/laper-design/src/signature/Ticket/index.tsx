/**
 * [INPUT]: React, lucide-react (Lock, Plus), cn from ../../utils, Tip & AutoScrollEdgeFades from ../../primitives, ./Ticket.css
 * [OUTPUT]: Ticket sidebar ticket shell, TicketTool header button, TicketProps, TicketToolProps, TicketTone, TicketStamp, TicketAction
 * [POS]: packages/laper-design/src/signature/Ticket/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type * as React from 'react';
import { forwardRef, useRef } from 'react';
import { Lock, Plus } from 'lucide-react';
import { cn } from '../../utils';
import { AutoScrollEdgeFades, Tip } from '../../primitives';
import './Ticket.css';

export type TicketTone = 'pasture';

export type TicketStamp = React.ComponentType<{
  size?: number;
  strokeWidth?: number;
  color?: string;
  className?: string;
}>;

export interface TicketAction {
  label: string;
  onClick?: () => void;
  href?: string;
  /** Custom leading icon; defaults to Plus, pass null to hide */
  icon?: TicketStamp | null;
  locked?: boolean;
  disabled?: boolean;
}

const TOOL_ICON_SIZE = 15;
const STUB_ICON_SIZE = 14;

export type TicketProps = {
  tone?: TicketTone;
  headSize?: 'default' | 'brand';
  title: React.ReactNode;
  tools?: React.ReactNode;
  action?: TicketAction;
  children?: React.ReactNode;
  className?: string;
} & Omit<React.HTMLAttributes<HTMLElement>, 'title' | 'children'>;

export function Ticket({
  tone = 'pasture',
  headSize = 'default',
  title,
  tools,
  action,
  children,
  className,
  ...rest
}: TicketProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const StubIcon = action?.locked ? Lock : action?.icon === undefined ? Plus : action.icon;

  const stubInner = action ? (
    <>
      {StubIcon ? (
        <span className="laper-ticket__stub-icon" aria-hidden="true">
          <StubIcon size={STUB_ICON_SIZE} color="currentColor" />
        </span>
      ) : null}
      <span className="truncate">{action.label}</span>
    </>
  ) : null;

  return (
    <section
      className={cn('laper-ticket', className)}
      data-tone={tone}
      data-head-size={headSize === 'brand' ? 'brand' : undefined}
      {...rest}
    >
      <header className="laper-ticket__head">
        <div className="laper-ticket__band">
          <div className={cn('laper-ticket__title', typeof title === 'string' && 'truncate')}>{title}</div>
          {tools ? <div className="laper-ticket__tools">{tools}</div> : null}
        </div>
      </header>
      <div aria-hidden="true" className="laper-ticket__tear">
        <span className="laper-ticket__tear-fill" />
        <span className="laper-ticket__tear-dash" />
        <svg className="laper-ticket__tear-arc laper-ticket__tear-arc--left" viewBox="0 0 6 10" fill="none">
          <path d="M 0.5 0 A 5 5 0 0 1 0.5 10" stroke="currentColor" strokeWidth="1" />
        </svg>
        <svg className="laper-ticket__tear-arc laper-ticket__tear-arc--right" viewBox="0 0 6 10" fill="none">
          <path d="M 5.5 0 A 5 5 0 0 0 5.5 10" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>
      <div className="laper-ticket__lower">
        {action ? (
          <div className="laper-ticket__stub-wrap">
            {action.href && !action.disabled ? (
              <a
                href={action.href}
                className="laper-ticket__stub"
                data-locked={action.locked || undefined}
                onClick={action.onClick}
              >
                {stubInner}
              </a>
            ) : (
              <button
                type="button"
                className="laper-ticket__stub"
                data-locked={action.locked || undefined}
                disabled={action.disabled}
                onClick={action.onClick}
              >
                {stubInner}
              </button>
            )}
          </div>
        ) : null}
        <div ref={bodyRef} data-scroll-edge-scope="true" className="laper-ticket__body">
          {children}
          <AutoScrollEdgeFades containerRef={bodyRef} />
        </div>
      </div>
    </section>
  );
}

export type TicketToolProps = {
  icon: TicketStamp;
  label: string;
  active?: boolean;
  tip?: boolean;
  className?: string;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'>;

export const TicketTool = forwardRef<HTMLButtonElement, TicketToolProps>(function TicketTool(
  { icon: Icon, label, active = false, tip = true, className, type = 'button', ...rest },
  ref,
) {
  return (
    <Tip label={label} disabled={!tip}>
      <button
        ref={ref}
        type={type}
        aria-label={label}
        data-active={active || undefined}
        className={cn('laper-ticket-tool', className)}
        {...rest}
      >
        <Icon size={TOOL_ICON_SIZE} color="currentColor" />
      </button>
    </Tip>
  );
});

export default Ticket;
