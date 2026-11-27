/**
 * [INPUT]: React, cn from ../../utils, AutoScrollEdgeFades from ../../primitives, ./ReceiptBarcode, ./Receipt.css
 * [OUTPUT]: ReceiptPlate, ReceiptPaper, ReceiptTear, ReceiptHeader, ReceiptSpaced, ReceiptSection, ReceiptCaption, ReceiptFaint, ReceiptDashes, ReceiptDoubleRule, ReceiptLine, ReceiptTag, ReceiptSignature, ReceiptSignedStub, ReceiptBarcode, ReceiptFlourish, ReceiptChangelogCard
 * [POS]: packages/laper-design/src/signature/Receipt/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type * as React from 'react';
import { forwardRef, memo, useCallback, useRef } from 'react';
import { cn } from '../../utils';
import { AutoScrollEdgeFades } from '../../primitives';
import {
  ReceiptBarcode,
  ReceiptFlourish,
  type ReceiptBarcodeProps,
  type ReceiptBarcodeVariant,
  type ReceiptFlourishProps,
} from './ReceiptBarcode';
import './Receipt.css';

export interface ReceiptPlateProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Action area rendered beneath the receipt paper */
  footer?: React.ReactNode;
}

export const ReceiptPlate = forwardRef<HTMLDivElement, ReceiptPlateProps>(function ReceiptPlate(
  { footer, className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cn('laper-receipt-plate', className)} {...rest}>
      {children}
      {footer ? <div className="laper-receipt-plate__footer">{footer}</div> : null}
    </div>
  );
});

export type ReceiptSurface = 'paper' | 'card';
export type ReceiptHost = 'card' | 'window' | 'ticket' | 'panel' | 'background';

export interface ReceiptPaperProps extends React.HTMLAttributes<HTMLDivElement> {
  surface?: ReceiptSurface;
  host?: ReceiptHost;
  raised?: boolean;
  highlighted?: boolean;
  edgeFades?: boolean;
}

export const ReceiptPaper = forwardRef<HTMLDivElement, ReceiptPaperProps>(function ReceiptPaper(
  { surface = 'paper', host, raised = false, highlighted = false, edgeFades = true, className, children, ...rest },
  ref,
) {
  const localRef = useRef<HTMLDivElement | null>(null);
  const setPaperRef = useCallback(
    (node: HTMLDivElement | null) => {
      localRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  return (
    <div
      ref={setPaperRef}
      data-surface={surface}
      data-host={host}
      data-raised={raised || undefined}
      data-highlighted={highlighted || undefined}
      data-scroll-edge-scope="true"
      className={cn('laper-receipt', className)}
      {...rest}
    >
      {children}
      {edgeFades ? <AutoScrollEdgeFades containerRef={localRef} className="laper-receipt__edge-fades" /> : null}
    </div>
  );
});

export const ReceiptTear = memo(function ReceiptTear({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('laper-receipt__tear', className)}>
      <span className="laper-receipt__tear-fill" />
      <span className="laper-receipt__tear-dash" />
      <svg className="laper-receipt__tear-arc laper-receipt__tear-arc--left" viewBox="0 0 6 10" fill="none">
        <path d="M 0.5 0 A 5 5 0 0 1 0.5 10" stroke="currentColor" strokeWidth="1" />
      </svg>
      <svg className="laper-receipt__tear-arc laper-receipt__tear-arc--right" viewBox="0 0 6 10" fill="none">
        <path d="M 5.5 0 A 5 5 0 0 0 5.5 10" stroke="currentColor" strokeWidth="1" />
      </svg>
    </div>
  );
});

export interface ReceiptSpacedProps extends React.HTMLAttributes<HTMLSpanElement> {
  centered?: boolean;
}

export const ReceiptSpaced = memo(function ReceiptSpaced({ centered = false, className, children, ...rest }: ReceiptSpacedProps) {
  return (
    <span className={cn('laper-receipt__spaced', centered && 'laper-receipt__spaced--center', className)} {...rest}>
      {children}
    </span>
  );
});

export interface ReceiptHeaderProps {
  align?: 'center' | 'between';
  compact?: boolean;
  icon?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  trailing?: React.ReactNode;
  metaLeft?: React.ReactNode;
  metaRight?: React.ReactNode;
  className?: string;
}

export const ReceiptHeader = memo(function ReceiptHeader({
  align = 'between',
  compact = false,
  icon,
  title,
  subtitle,
  trailing,
  metaLeft,
  metaRight,
  className,
}: ReceiptHeaderProps) {
  const hasMeta = metaLeft != null || metaRight != null;
  return (
    <header className={cn('laper-receipt__head', compact && 'laper-receipt__head--compact', className)}>
      {align === 'center' ? (
        <div className="laper-receipt__head-main laper-receipt__head-main--center">
          {icon ? <span className="inline-flex shrink-0 items-center">{icon}</span> : null}
          <span className="min-w-0 truncate text-base font-semibold leading-tight text-foreground">{title}</span>
        </div>
      ) : (
        <div className="laper-receipt__head-main laper-receipt__head-main--between">
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            {icon ? <span className="inline-flex shrink-0 items-center text-muted-foreground">{icon}</span> : null}
            <span className="shrink-0 text-sm font-semibold leading-tight text-foreground">{title}</span>
            {subtitle ? <span className="min-w-0 truncate text-xs text-muted-foreground">{subtitle}</span> : null}
          </div>
          {trailing ? <div className="flex shrink-0 items-center gap-1.5">{trailing}</div> : null}
        </div>
      )}
      {hasMeta ? (
        <div className="laper-receipt__head-meta">
          <span className="shrink-0 font-mono tabular-nums">{metaLeft}</span>
          <span className="min-w-0 truncate">{metaRight}</span>
        </div>
      ) : null}
    </header>
  );
});

export interface ReceiptSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  compact?: boolean;
  scrollable?: boolean;
}

export const ReceiptSection = memo(function ReceiptSection({
  compact = false,
  scrollable = false,
  className,
  children,
  ...rest
}: ReceiptSectionProps) {
  return (
    <div
      data-scroll-body={scrollable ? 'true' : undefined}
      className={cn(
        'laper-receipt__section',
        compact && 'laper-receipt__section--compact',
        scrollable && 'laper-receipt__section--scrollable scrollbar-hide',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
});

export const ReceiptCaption = memo(function ReceiptCaption({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('laper-receipt__caption', className)}>{children}</div>;
});

export const ReceiptFaint = memo(function ReceiptFaint({ className, children }: { className?: string; children: React.ReactNode }) {
  return <p className={cn('laper-receipt__faint m-0', className)}>{children}</p>;
});

export const ReceiptDashes = memo(function ReceiptDashes({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('laper-receipt__dashes', className)} />;
});

export const ReceiptDoubleRule = memo(function ReceiptDoubleRule({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('laper-receipt__double-rule', className)}>
      <div className="laper-receipt__dashes" />
      <div className="laper-receipt__dashes" />
    </div>
  );
});

export interface ReceiptLineProps {
  label: React.ReactNode;
  value: React.ReactNode;
  icon?: React.ReactNode;
  strong?: boolean;
  className?: string;
}

export const ReceiptLine = memo(function ReceiptLine({ label, value, icon, strong = false, className }: ReceiptLineProps) {
  return (
    <div data-strong={strong || undefined} className={cn('laper-receipt__line', className)}>
      <span className="laper-receipt__line-label">
        {icon ? <span className="inline-flex shrink-0 items-center text-rail-glyph">{icon}</span> : null}
        <span className="truncate">{label}</span>
      </span>
      <span aria-hidden="true" className="laper-receipt__line-leader">
        <span className="laper-receipt__dashes block" />
      </span>
      <span className="laper-receipt__line-value">{value}</span>
    </div>
  );
});

export interface ReceiptTagProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'default' | 'primary' | 'solid';
}

export const ReceiptTag = memo(function ReceiptTag({ tone = 'default', className, children, ...rest }: ReceiptTagProps) {
  return (
    <span data-tone={tone} className={cn('laper-receipt__tag', className)} {...rest}>
      {children}
    </span>
  );
});

export interface ReceiptSignatureProps {
  icon?: React.ReactNode;
  signedName?: React.ReactNode;
  note?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const ReceiptSignature = memo(function ReceiptSignature({
  icon,
  signedName,
  note,
  action,
  className,
}: ReceiptSignatureProps) {
  return (
    <div className={cn('laper-receipt__signature', className)}>
      <div className="laper-receipt__signature-field">
        <div className="laper-receipt__signature-line">
          {icon ? <span className="inline-flex shrink-0 items-center text-rail-glyph">{icon}</span> : null}
          {signedName ? <span className="min-w-0 truncate text-sm font-semibold">{signedName}</span> : null}
        </div>
        {note ? <span className="laper-receipt__faint">{note}</span> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
});

export interface ReceiptChangelogGroupData {
  kind: 'new' | 'improved' | 'fixed';
  label: string;
  items: string[];
}

export interface ReceiptChangelogCardProps {
  version: string;
  date?: string;
  current?: boolean;
  currentLabel?: string;
  groups: ReceiptChangelogGroupData[];
  surface?: ReceiptSurface;
  host?: ReceiptHost;
  showBarcode?: boolean;
  className?: string;
}

export const ReceiptChangelogCard = memo(function ReceiptChangelogCard({
  version,
  date,
  current = false,
  currentLabel,
  groups,
  surface = 'paper',
  host,
  showBarcode = false,
  className,
}: ReceiptChangelogCardProps) {
  return (
    <ReceiptPaper surface={surface} host={host} highlighted={current} className={className}>
      <ReceiptHeader
        align="between"
        title={<ReceiptSpaced>{`v${version.replace(/^v/i, '')}`}</ReceiptSpaced>}
        subtitle={current && currentLabel ? <ReceiptTag tone="primary">{currentLabel}</ReceiptTag> : undefined}
        trailing={date ? <span className="laper-receipt__serial">{date}</span> : undefined}
      />
      <ReceiptTear />
      <ReceiptSection className="gap-2.5">
        {groups.map((group) => (
          <div key={`${group.kind}-${group.label}`} className="laper-receipt__changelog-group">
            <ReceiptCaption>{group.label}</ReceiptCaption>
            <ul className="laper-receipt__changelog-items">
              {group.items.map((item, idx) => (
                <li key={idx} className="laper-receipt__changelog-item">
                  <span aria-hidden="true" data-kind={group.kind} className="laper-receipt__changelog-dot" />
                  <span className="min-w-0 flex-1">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </ReceiptSection>
      {showBarcode ? (
        <>
          <ReceiptTear />
          <ReceiptSection compact className="items-center">
            <div className="w-full max-w-[200px]">
              <ReceiptBarcode seed={`release-${version}`} height={20} variant={current ? 'inked' : 'flat'} tone={current ? 'ink' : 'default'} />
            </div>
          </ReceiptSection>
        </>
      ) : null}
    </ReceiptPaper>
  );
});

export interface ReceiptSignedStubProps {
  seed: string | number;
  caption: React.ReactNode;
  label: React.ReactNode;
  signer: React.ReactNode;
  barcodeHeight?: number;
  className?: string;
}

export const ReceiptSignedStub = memo(function ReceiptSignedStub({
  seed,
  caption,
  label,
  signer,
  barcodeHeight = 24,
  className,
}: ReceiptSignedStubProps) {
  return (
    <div className={cn('laper-receipt__signed-stub', className)}>
      <div className="laper-receipt__signed-stub-code">
        <ReceiptBarcode seed={seed} variant="inked" tone="ink" height={barcodeHeight} />
        <span className="laper-receipt__signed-stub-caption">{caption}</span>
      </div>
      <div className="laper-receipt__signed-stub-sign">
        <span className="laper-receipt__signed-stub-label">{label}</span>
        <span className="laper-receipt__signed-stub-signer">{signer}</span>
        <span aria-hidden="true" className="laper-receipt__signed-stub-flourish">
          <ReceiptFlourish seed={seed} />
        </span>
      </div>
    </div>
  );
});

export { ReceiptBarcode, ReceiptFlourish };
export type { ReceiptBarcodeProps, ReceiptBarcodeVariant, ReceiptFlourishProps };
