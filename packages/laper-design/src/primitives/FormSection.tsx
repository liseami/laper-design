/**
 * [INPUT]: React
 * [OUTPUT]: FormSection, FormField, FormSectionProps, FormFieldProps
 * [POS]: packages/laper-design/src/primitives/FormSection.tsx — nested double-surface settings section and field layout
 * [PROTOCOL]: Update this header on change.
 */

import React from 'react';

export interface FormSectionProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  children?: React.ReactNode;
  variant?: 'normal' | 'danger';
  maxHeight?: number;
  fill?: boolean;
  compact?: boolean;
  contentRef?: React.Ref<HTMLDivElement>;
  className?: string;
}

const FormSection = ({
  title,
  description,
  action,
  children,
  variant = 'normal',
  maxHeight,
  fill = false,
  compact = false,
  contentRef,
  className = '',
}: FormSectionProps) => (
  <div
    className={`flex flex-col gap-0 p-1 bg-muted rounded-2xl shadow-inset ${
      fill ? 'flex-1 min-h-0' : ''
    } ${className}`}
  >
    <div
      className={`flex items-center justify-between ${
        compact ? 'px-4 py-2' : 'px-6 py-4'
      }`}
    >
      <div className="flex flex-col gap-1">
        <h3
          className={`text-sm font-medium ${
            variant === 'danger' ? 'text-error' : 'text-foreground'
          }`}
        >
          {title}
        </h3>
        {description && (
          <p
            className={`${
              compact ? 'text-xs' : 'text-sm'
            } font-normal leading-snug text-muted-foreground`}
          >
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>

    <div
      ref={contentRef}
      className={`flex flex-col bg-background rounded-2xl shadow-card ${
        fill ? 'flex-1 min-h-0' : ''
      }`}
      style={
        maxHeight ? { maxHeight: `${maxHeight}px`, overflowY: 'auto' } : undefined
      }
    >
      {children}
    </div>
  </div>
);

export interface FormFieldProps {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  children?: React.ReactNode;
  showBorder?: boolean;
  /** 'hstack' (side-by-side) or 'vstack' (stacked) */
  layout?: 'hstack' | 'vstack';
  className?: string;
}

export const FormField = ({
  label,
  hint,
  children,
  showBorder = false,
  layout = 'hstack',
  className = '',
}: FormFieldProps) => {
  if (layout === 'vstack') {
    return (
      <div
        className={`flex flex-col gap-2 px-6 py-6 ${
          showBorder ? 'border-b border-border' : ''
        } ${className}`}
      >
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-foreground">{label}</label>
          {hint && (
            <p className="text-sm font-normal leading-snug text-muted-foreground">
              {hint}
            </p>
          )}
        </div>
        <div className="w-full">{children}</div>
      </div>
    );
  }

  return (
    <div
      className={`flex justify-between items-start gap-20 px-6 py-6 ${
        showBorder ? 'border-b border-border' : ''
      } ${className}`}
    >
      <div className="flex flex-col gap-1 max-w-60">
        <label className="text-sm font-medium text-foreground">{label}</label>
        {hint && (
          <p className="text-sm font-normal leading-snug text-muted-foreground">
            {hint}
          </p>
        )}
      </div>
      <div className="flex items-end justify-end flex-1">{children}</div>
    </div>
  );
};

export { FormSection };
export default FormSection;
