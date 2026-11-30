/**
 * [INPUT]: CodeBlock from laper-design/ai; SegmentedControl from laper-design/primitives; cn from laper-design/utils; SourceCredit from ../credits
 * [OUTPUT]: Specimen gallery frame, SectionHeader, SpecimenProps, SectionHeaderProps, SpecimenSurface
 * [POS]: apps/playground/src/components/Specimen.tsx — shared frame for every playground section; renders third-party source credits under the title
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */

import { useState, type ReactNode } from 'react';
import { Code2, Eye } from 'lucide-react';
import { CodeBlock } from 'laper-design/ai';
import { SegmentedControl } from 'laper-design/primitives';
import { cn } from 'laper-design/utils';
import type { SourceCredit } from '../credits';

/* ═══════════════════════════════════════════════════════════════════════════
 * Specimen Contract (Shared across all gallery sections)
 * ═══════════════════════════════════════════════════════════════════════════ */

export type SpecimenSurface =
  | 'panel'
  | 'window'
  | 'background'
  | 'dot-grid'
  | 'striped'
  | 'dark-theater';

export interface SpecimenProps {
  id?: string;
  index?: string;
  title: string;
  subtitle?: string;
  importPath?: string;
  surface?: SpecimenSurface;
  code?: string;
  /** Third-party origin of the demoed code, shown under the subtitle */
  credits?: readonly SourceCredit[];
  controls?: ReactNode;
  children: ReactNode;
  className?: string;
  stageClassName?: string;
}

export interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  importPath?: string;
  stats?: Array<{ label: string; value: string }>;
}

const SURFACE_CLASSES: Record<SpecimenSurface, string> = {
  panel: 'bg-panel border-border/60',
  window: 'bg-window border-border/60',
  background: 'bg-background border-border/60',
  'dot-grid': 'stage-dot-grid border-border/60',
  striped: 'stage-striped border-border/60',
  'dark-theater': 'bg-[#0a0a09] text-[#fbfaf9] border-white/10 shadow-lg',
};

const VIEW_MODES = [
  { value: 'preview', label: 'Preview', icon: Eye },
  { value: 'code', label: 'Code', icon: Code2 },
];

export function SectionHeader({
  eyebrow,
  title,
  description,
  importPath,
  stats,
}: SectionHeaderProps) {
  return (
    <header className="border-b border-hairline pb-7">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-tech-green" />
          {eyebrow}
        </span>
        {importPath && (
          <code className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] font-medium text-muted-foreground ring-1 ring-hairline">
            {importPath}
          </code>
        )}
      </div>

      <h1 className="mt-3 text-[26px] font-semibold leading-[1.15] tracking-tight text-foreground md:text-[32px]">
        {title}
      </h1>

      <p className="mt-2.5 max-w-2xl text-[14px] leading-relaxed text-muted-foreground md:text-[15px]">
        {description}
      </p>

      {stats && stats.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2.5">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-baseline gap-2">
              <span className="font-number text-[16px] font-semibold tracking-tight text-foreground">
                {stat.value}
              </span>
              <span className="text-[12px] text-muted-foreground">{stat.label}</span>
            </div>
          ))}
        </div>
      )}
    </header>
  );
}

function CreditLine({ credits }: { credits: readonly SourceCredit[] }) {
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 font-mono text-[11px] text-muted-foreground">
      <span className="text-muted-foreground/70">Source</span>
      {credits.map((credit, i) => (
        <span key={credit.href} className="inline-flex items-center gap-1">
          {i > 0 && <span aria-hidden="true">·</span>}
          <a
            href={credit.href}
            target="_blank"
            rel="noreferrer"
            className="text-foreground underline decoration-hairline-strong underline-offset-2 hover:decoration-foreground"
          >
            {credit.name}
          </a>
          <span>by {credit.author}</span>
          <span className="rounded bg-muted px-1 ring-1 ring-hairline">{credit.license}</span>
        </span>
      ))}
    </p>
  );
}

export function Specimen({
  id,
  index,
  title,
  subtitle,
  importPath,
  surface = 'panel',
  code,
  credits,
  controls,
  children,
  className,
  stageClassName,
}: SpecimenProps) {
  const [view, setView] = useState<'preview' | 'code'>('preview');
  const hasCode = Boolean(code && code.trim().length > 0);

  return (
    <section id={id} className={cn('scroll-mt-20 space-y-3.5', className)}>
      {/* Quiet Editorial Header Above the Stage */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            {index && (
              <span className="font-mono text-[11px] font-semibold tracking-wider text-primary/80 tabular-nums">
                {index}
              </span>
            )}
            <h2 className="text-[16px] font-semibold tracking-tight text-foreground md:text-[18px]">
              {title}
            </h2>
            {importPath && (
              <code className="rounded-md bg-muted/80 px-2 py-0.5 font-mono text-[11px] font-medium text-muted-foreground ring-1 ring-hairline">
                {importPath}
              </code>
            )}
          </div>
          {subtitle && (
            <p className="max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
              {subtitle}
            </p>
          )}
          {credits && credits.length > 0 && <CreditLine credits={credits} />}
        </div>

        {(controls || hasCode) && (
          <div className="flex flex-wrap items-center gap-2">
            {controls}
            {hasCode && (
              <SegmentedControl
                items={VIEW_MODES}
                value={view}
                onChange={(next) => setView(next === 'code' ? 'code' : 'preview')}
              />
            )}
          </div>
        )}
      </div>

      {/* Studio Gallery Stage or Syntax-Highlighted CodeBlock */}
      {hasCode && view === 'code' ? (
        <CodeBlock
          code={code!}
          filename={importPath ?? title}
          language="tsx"
          className="specimen-code rounded-card"
          bodyClassName="max-h-[460px]"
        />
      ) : (
        <div
          className={cn(
            'relative min-h-[160px] rounded-card border p-6 md:p-10 transition-colors',
            SURFACE_CLASSES[surface],
            stageClassName,
          )}
        >
          {children}
        </div>
      )}
    </section>
  );
}

export default Specimen;
