/**
 * [INPUT]: React useMemo, lucide-react icons (Check, Code2, Copy), LaperScrollArea from ../../primitives, cn from ../../utils, ./tokenize, ./useCopyFeedback, ./CodeBlock.css
 * [OUTPUT]: CodeBlock syntax-highlighted code panel, CodeBlockLabels, CodeBlockProps
 * [POS]: packages/laper-design/src/ai/CodeBlock/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import { useMemo } from 'react';
import { Check, Code2, Copy } from 'lucide-react';
import { LaperScrollArea } from '../../primitives';
import { cn } from '../../utils';
import { tokenizeLine } from './tokenize';
import { useCopyFeedback } from './useCopyFeedback';
import './CodeBlock.css';

export interface CodeBlockLabels {
  copy?: string;
  copied?: string;
}

export interface CodeBlockProps {
  /** Source code split by newline and copied on click */
  code: string;
  /** Header filename (takes precedence over language) */
  filename?: string;
  /** Header language label when filename is omitted */
  language?: string;
  /** Copy button label (defaults to "Copy") */
  copyLabel?: string;
  /** Copied confirmation label (defaults to "Copied") */
  copiedLabel?: string;
  /** Optional i18n label overrides */
  labels?: CodeBlockLabels;
  /** Show line-number gutter (default: true) */
  lineNumbers?: boolean;
  /** Fired after successful clipboard copy */
  onCopy?: (text: string) => void;
  className?: string;
  /** Classes applied to the scrollable body (e.g. max-h-96) */
  bodyClassName?: string;
}

export const CodeBlock = ({
  code,
  filename,
  language,
  copyLabel,
  copiedLabel,
  labels,
  lineNumbers = true,
  onCopy,
  className,
  bodyClassName,
}: CodeBlockProps) => {
  const { copied, copy } = useCopyFeedback(code, onCopy);
  const lines = useMemo(() => code.replace(/\n$/, '').split('\n').map(tokenizeLine), [code]);
  const title = filename ?? language;
  const CopyIcon = copied ? Check : Copy;
  const resolvedCopyLabel = copyLabel ?? labels?.copy ?? 'Copy';
  const resolvedCopiedLabel = copiedLabel ?? labels?.copied ?? 'Copied';

  return (
    <div className={cn('w-full overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-hairline', className)}>
      <div className="flex h-11 items-center gap-2 border-b border-hairline px-4 text-sm">
        {title && (
          <span className="inline-flex min-w-0 items-center gap-2">
            <Code2 size={15} className="shrink-0 text-rail-glyph" />
            <span className="truncate font-mono leading-none text-foreground">{title}</span>
          </span>
        )}
        <button
          type="button"
          aria-label={copied ? resolvedCopiedLabel : resolvedCopyLabel}
          onClick={copy}
          className={cn(
            '-mr-1 ml-auto flex h-6 items-center gap-1 rounded-md px-1.5 text-sm font-medium transition-colors duration-150 hover:bg-hover',
            copied ? 'text-success' : 'text-rail-glyph hover:text-foreground',
          )}
        >
          <CopyIcon size={12} />
          {copied ? resolvedCopiedLabel : resolvedCopyLabel}
        </button>
      </div>

      <LaperScrollArea className={bodyClassName} hideHorizontal>
        <div className="relative py-3 font-mono text-sm leading-relaxed text-muted-foreground">
          {lineNumbers && <span aria-hidden className="pointer-events-none absolute inset-y-0 left-5 w-px bg-hairline" />}
          {lines.map((tokens, lineIndex) => (
            <div key={lineIndex} className="flex items-start">
              {lineNumbers && (
                <span aria-hidden className="w-5 shrink-0 select-none text-center text-xs text-rail-glyph">
                  {lineIndex + 1}
                </span>
              )}
              <code className={cn('min-w-0 flex-1 whitespace-pre-wrap break-words pr-3', lineNumbers ? 'pl-1' : 'pl-3')}>
                {tokens.map((token, tokenIndex) =>
                  token.kind === 'plain' ? (
                    <span key={tokenIndex}>{token.text}</span>
                  ) : (
                    <span key={tokenIndex} className={`code-block-token-${token.kind}`}>
                      {token.text}
                    </span>
                  ),
                )}
              </code>
            </div>
          ))}
        </div>
      </LaperScrollArea>
    </div>
  );
};

export default CodeBlock;
