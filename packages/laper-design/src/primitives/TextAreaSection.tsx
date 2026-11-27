/**
 * [INPUT]: React
 * [OUTPUT]: TextAreaSection component and TextAreaSectionProps type
 * [POS]: packages/laper-design/src/primitives/TextAreaSection.tsx — FormSection-aligned double-surface textarea block
 * [PROTOCOL]: Update this header on change.
 */

import React from 'react';

export interface TextAreaSectionProps {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  value?: string | number;
  onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
  placeholder?: string;
  rows?: number;
  textareaClassName?: string;
  className?: string;
}

const TextAreaSection = ({
  label,
  hint,
  value,
  onChange,
  placeholder = '',
  rows = 6,
  textareaClassName,
  className = '',
}: TextAreaSectionProps) => (
  <div
    className={`flex flex-col gap-0 rounded-2xl bg-muted p-1 shadow-inset ${className}`}
  >
    {label && (
      <div className="flex flex-col gap-1 px-6 py-4">
        <h3 className="text-sm font-medium text-foreground">{label}</h3>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
    )}

    <div className="flex flex-col overflow-hidden rounded-2xl bg-background shadow-card">
      <textarea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className={`w-full border-none bg-transparent px-6 py-4 font-normal text-foreground focus:outline-none resize-none ${
          textareaClassName ?? 'text-base leading-relaxed'
        }`}
      />
    </div>
  </div>
);

export { TextAreaSection };
export default TextAreaSection;
