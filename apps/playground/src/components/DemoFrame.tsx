import { useState, type ReactNode } from 'react';
import { Check, Code2, Copy } from 'lucide-react';
import { cn } from 'laper-design/utils';

export interface DemoFrameProps {
  title: string;
  description?: string;
  badge?: string;
  code?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  stageClassName?: string;
}

export function DemoFrame({
  title,
  description,
  badge,
  code,
  actions,
  children,
  className,
  stageClassName,
}: DemoFrameProps) {
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }
  };

  return (
    <section
      className={cn(
        'overflow-hidden rounded-xl border border-hairline bg-card shadow-card',
        className,
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-ticket-face px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold tracking-tight text-foreground">{title}</h3>
            {badge && (
              <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground ring-1 ring-hairline">
                {badge}
              </span>
            )}
          </div>
          {description && (
            <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {actions}
          {code && (
            <>
              <button
                type="button"
                onClick={() => setShowCode((v) => !v)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border border-hairline px-2.5 py-1 text-xs font-medium transition-colors',
                  showCode
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-panel text-muted-foreground hover:bg-hover hover:text-foreground',
                )}
              >
                <Code2 className="size-3.5" />
                {showCode ? 'Hide Code' : 'Code'}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy code snippet"
                className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-panel px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
              >
                {copied ? <Check className="size-3.5 text-primary" /> : <Copy className="size-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </>
          )}
        </div>
      </header>

      <div className={cn('p-5', stageClassName)}>{children}</div>

      {code && showCode && (
        <div className="border-t border-hairline bg-window p-4">
          <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-foreground">
            <code>{code}</code>
          </pre>
        </div>
      )}
    </section>
  );
}
