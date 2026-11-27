/**
 * [INPUT]: React, TextMorph from ../TextMorph, cn from ../../utils, ./scroll-driven-mask.css
 * [OUTPUT]: A4PaperContainer editorial manuscript sheet with optional textureUrl & CSS paper fallback, A4PaperContainerProps, A4PaperContainerLabels
 * [POS]: packages/laper-design/src/signature/A4PaperContainer/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { TextMorph } from '../TextMorph';
import { cn } from '../../utils';
import './scroll-driven-mask.css';

export interface A4PaperContainerLabels {
  defaultScriptTitle?: string;
}

export type A4PaperVariant = 'chat' | 'script' | 'outline' | 'headerless';

export interface A4PaperContainerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  children?: React.ReactNode;
  title?: string;
  variant?: A4PaperVariant;
  showHeader?: boolean;
  showHoles?: boolean;
  showTopMask?: boolean;
  showBottomMask?: boolean;
  roundedCorners?: 'all' | 'top' | 'none';
  contentRef?: React.Ref<HTMLDivElement>;
  flatScroll?: boolean;
  animateTitle?: boolean;
  /** Optional tiled paper texture URL; falls back to CSS editorial paper grain */
  textureUrl?: string;
  /** Optional date string override in the paper header */
  dateLabel?: React.ReactNode;
  /** Optional label overrides */
  labels?: A4PaperContainerLabels;
  headerTitleClass?: string;
  contentPaddingClass?: string;
  headerPaddingClass?: string;
}

interface VariantPreset {
  defaultTitle: string;
  backgroundType: 'lines' | 'image';
  padding: string;
  headerPadding: string;
  maskHeight: number;
  scrollBuffer: string;
  hideHeader?: boolean;
  headerTitleClass?: string;
  headerDateClass?: string;
}

const CSS_PAPER_FALLBACK: React.CSSProperties = {
  backgroundImage: `
    radial-gradient(circle at 18% 12%, color-mix(in srgb, var(--foreground) 2.5%, transparent) 0, transparent 48%),
    radial-gradient(circle at 82% 88%, color-mix(in srgb, var(--foreground) 2%, transparent) 0, transparent 52%),
    linear-gradient(180deg, color-mix(in srgb, var(--card) 92%, var(--muted)) 0%, var(--muted) 100%)
  `,
};

export const A4PaperContainer = ({
  children,
  title,
  variant = 'chat',
  showHeader = true,
  showHoles = true,
  showTopMask = true,
  showBottomMask = true,
  roundedCorners = 'top',
  className,
  style,
  contentRef,
  flatScroll = false,
  animateTitle = true,
  textureUrl,
  dateLabel,
  labels,
  headerTitleClass: headerTitleClassProp,
  contentPaddingClass: contentPaddingClassProp,
  headerPaddingClass: headerPaddingClassProp,
  ...rest
}: A4PaperContainerProps) => {
  const variantConfig: Record<'script' | 'outline', VariantPreset> = {
    script: {
      defaultTitle: labels?.defaultScriptTitle ?? 'SCREENPLAY',
      backgroundType: 'lines',
      padding: 'px-16 pt-8 pb-16',
      headerPadding: 'px-16 pt-8',
      maskHeight: 100,
      scrollBuffer: '0.5rem',
    },
    outline: {
      defaultTitle: '',
      backgroundType: 'image',
      padding: 'pl-12 pr-6 pt-20 pb-8',
      headerPadding: 'pl-12 pr-6 py-3',
      maskHeight: 120,
      scrollBuffer: '0.5rem',
      hideHeader: variant === 'headerless',
      headerTitleClass: 'text-xl font-screenplay leading-[1.8] text-foreground',
      headerDateClass: 'text-xl font-screenplay leading-[1.8] text-muted-foreground/60',
    },
  };

  const config = variant === 'script' ? variantConfig.script : variantConfig.outline;
  const contentPadding = contentPaddingClassProp ?? config.padding;
  const headerPadding = headerPaddingClassProp ?? config.headerPadding;
  const displayTitle = title ?? config.defaultTitle;

  const roundedClass = {
    all: 'rounded-xl',
    top: 'rounded-t-xl rounded-b-none',
    none: '',
  }[roundedCorners];

  const borderClass = {
    all: 'border',
    top: 'border border-b-0',
    none: 'border',
  }[roundedCorners];

  const resolvedDate =
    dateLabel ??
    new Date().toLocaleDateString(undefined, {
      month: '2-digit',
      day: '2-digit',
      year: '2-digit',
    });

  const renderBackground = () => {
    if (config.backgroundType === 'image') {
      if (textureUrl) {
        return (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-[0.35]"
            style={{
              backgroundImage: `url(${textureUrl})`,
              backgroundRepeat: 'repeat',
              mixBlendMode: 'multiply',
            }}
          />
        );
      }
      return <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={CSS_PAPER_FALLBACK} />;
    }

    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            repeating-linear-gradient(
              0deg,
              transparent,
              transparent 23px,
              color-mix(in srgb, var(--foreground) 8%, transparent) 23px,
              color-mix(in srgb, var(--foreground) 8%, transparent) 24px
            ),
            repeating-linear-gradient(
              90deg,
              transparent,
              transparent 2px,
              color-mix(in srgb, var(--foreground) 2%, transparent) 2px,
              color-mix(in srgb, var(--foreground) 2%, transparent) 3px
            )
          `,
          backgroundColor: 'var(--card)',
        }}
      />
    );
  };

  return (
    <div
      className={cn(
        flatScroll ? 'w-full' : 'h-full w-full overflow-hidden',
        'bg-muted flex flex-col border-border relative',
        roundedClass,
        borderClass,
        className,
      )}
      style={style}
      {...rest}
    >
      {/* Top perforated tear strip */}
      <div className="h-2 border-b border-dashed border-border bg-[repeating-linear-gradient(90deg,var(--muted)_0px,var(--muted)_8px,var(--color-border)_8px,var(--color-border)_9px)]" />

      {renderBackground()}

      {showHeader && !config.hideHeader && (
        <div className={cn('absolute top-2 left-0 right-0 pointer-events-none z-20', headerPadding)}>
          <div>
            <div className="mb-1.5">
              {animateTitle ? (
                <TextMorph
                  text={displayTitle}
                  duration={25}
                  className={headerTitleClassProp ?? config.headerTitleClass ?? 'text-base text-foreground'}
                />
              ) : (
                <div className={headerTitleClassProp ?? config.headerTitleClass ?? 'text-base text-foreground'}>
                  {displayTitle}
                </div>
              )}
            </div>
            <div className={config.headerDateClass ?? 'text-xs font-mono text-muted-foreground/60'}>
              {resolvedDate}
            </div>
          </div>
        </div>
      )}

      {showHoles && (
        <div
          aria-hidden="true"
          className="absolute left-4 top-0 bottom-0 w-2 pointer-events-none z-5"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(127,127,127,0.25) 0 2.6px, rgba(127,127,127,0.5) 2.6px 3.6px, transparent 3.6px)',
            backgroundSize: '8px 52px',
            backgroundRepeat: 'repeat-y',
            backgroundPosition: 'center 14px',
          }}
        />
      )}

      {flatScroll ? (
        <div ref={contentRef} className={cn('relative', contentPadding)}>
          {children}
        </div>
      ) : (
        <div className="relative flex-1 overflow-hidden">
          <div
            ref={contentRef}
            className={cn(
              'absolute inset-0 overflow-y-auto scrollbar-hide',
              contentPadding,
              (showTopMask || showBottomMask) && 'scroll-driven-mask',
            )}
            style={
              {
                '--mask-height': `${config.maskHeight}px`,
                '--scroll-buffer': config.scrollBuffer,
                '--top-mask-height': '0px',
                '--bottom-mask-height': showBottomMask ? `${config.maskHeight}px` : '0px',
              } as React.CSSProperties
            }
          >
            {children}
          </div>
        </div>
      )}
    </div>
  );
};

export default A4PaperContainer;
