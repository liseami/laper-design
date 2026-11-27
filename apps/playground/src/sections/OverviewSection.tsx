import { useState } from 'react';
import { Check, Copy, Layers, Palette, Sparkles, Terminal, Wind } from 'lucide-react';
import { laperColors } from 'laper-design/tokens';
import { DemoFrame } from '../components/DemoFrame';

const INSTALL_CMD = 'bun add laper-design framer-motion lucide-react';

const QUICKSTART_CODE = `/* 1. app/index.css (Tailwind CSS v4) */
@import "tailwindcss";
@import "laper-design/styles";

/* 2. app/main.tsx */
import { GlobalCaretLayer } from "laper-design/caret";
import { laperColors, getSmartColor } from "laper-design/tokens";
import { TRANSITION, VARIANTS } from "laper-design/motion";

export function Root({ children }: { children: React.ReactNode }) {
  return (
    <>
      <GlobalCaretLayer />
      {children}
    </>
  );
}`;

const SUBPATHS = [
  { path: 'laper-design/styles', role: 'Tailwind v4 @theme tokens, light/dark surface ladder, squircles, shimmer, stagger CSS' },
  { path: 'laper-design/tokens', role: '37-color Racing Green harmonic spectrum, honeycomb hue sort, smart contrast picker' },
  { path: 'laper-design/motion', role: 'Critically-damped springs (ζ >= 1), zero-overshoot beziers, VARIANTS, CARET, DUST' },
  { path: 'laper-design/caret', role: 'Zed-inspired global 4-corner spring caret layer with data-caret="native" opt-out' },
  { path: 'laper-design/utils', role: 'cn, emphasize, SSR-safe platform/RENDER_CAPS, darkMode, appVisibility, frameLoop' },
  { path: 'laper-design/hooks', role: 'useAsyncSubmit, useResizableWidth, useScrollEdges, useDomSelectionRect' },
  { path: 'laper-design/primitives', role: 'Radix-backed form, menu, button, toggle, tooltip, scroll area, and panel primitives' },
  { path: 'laper-design/signature', role: 'Tactile Receipt, Ticket, Keycap, WoolRope, CardEars, LetterPaper, RecordsTable' },
  { path: 'laper-design/ai', role: 'AI-native ThinkingTrace, ToolTrace, GlideMenu, StreamText, PixelLoader, CodeBlock' },
  { path: 'laper-design/effects', role: 'GeneratingOverlay, BlurText, LiquidGlass, Waves, Aurora, PrismaticBurst, Dust' },
  { path: 'laper-design/charts', role: 'Canvas-rendered dither-kit Cartesian & Polar chart facade' },
];

const PILLARS = [
  {
    icon: Layers,
    title: 'Warm Paper Surface Ladder',
    body: 'Depth comes from calibrated warmth (#f1f0ee → #faf9f8 → #fefdfc in light; #0a0a09 → #181716 → #1a1918 in dark) and 1px hairlines — never backdrop-blur storms.',
  },
  {
    icon: Wind,
    title: 'Zero-Overshoot Physics (ζ ≥ 1)',
    body: 'Every spring is critically damped or overdamped and every cubic-bezier keeps y ≤ 1. Controls launch briskly and settle with calm tactile damping.',
  },
  {
    icon: Sparkles,
    title: 'AI-Native & Tactile Craft',
    body: 'Purpose-built primitives for streaming agent reasoning, tool execution traces, perforated paper tickets, receipts with radial notches, and smooth global carets.',
  },
  {
    icon: Palette,
    title: '37-Color Perceptual Spectrum',
    body: 'Anchored on Racing Green (#1a4a35 / #34b374) with precomputed honeycomb hue order, FNV-1a deterministic seeding, and Euclidean distance selection.',
  },
];

export function OverviewSection() {
  const [copiedCmd, setCopiedCmd] = useState(false);

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_CMD);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-6">
      {/* Editorial Hero */}
      <div className="relative overflow-hidden rounded-xl border border-hairline bg-ticket-face p-6 md:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1.5"
          style={{
            background:
              'repeating-linear-gradient(-45deg, var(--primary) 0px, var(--primary) 8px, color-mix(in srgb, var(--primary) 72%, var(--background)) 8px, color-mix(in srgb, var(--primary) 72%, var(--background)) 16px)',
          }}
        />
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-primary">
          <span className="inline-block size-1.5 rounded-full bg-tech-green" />
          <span>OPEN SOURCE DESIGN FRAMEWORK · MIT LICENSE</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground md:text-[28px] md:leading-tight">
          Tactile Cinema &amp; Editorial Paper UI for Modern Creative &amp; AI Apps
        </h1>
        <p className="mt-2.5 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Extracted from Laper&apos;s collaborative filmmaking and screenwriting studio. Built on
          React 19, Radix UI, Framer Motion, and Tailwind CSS v4 with compressed desktop-grade
          typography, zero-overshoot physics, and tree-shakeable subpath exports.
        </p>

        {/* Copyable Install Bar */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2.5 rounded-lg border border-hairline bg-panel px-3 py-2 font-mono text-sm text-foreground shadow-2xs">
            <Terminal className="size-3.5 text-primary" />
            <span>{INSTALL_CMD}</span>
            <button
              type="button"
              onClick={copyInstall}
              className="ml-1 inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-sans font-medium text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
            >
              {copiedCmd ? <Check className="size-3 text-primary" /> : <Copy className="size-3" />}
              {copiedCmd ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg border border-hairline bg-panel px-3 py-2 text-xs text-muted-foreground">
            <span className="font-number font-semibold text-foreground">{laperColors.length}</span>
            <span>harmonic colors</span>
            <span className="mx-1 text-border">·</span>
            <span className="font-number font-semibold text-foreground">11</span>
            <span>subpath entry points</span>
          </div>
        </div>
      </div>

      {/* 4 Architecture Pillars */}
      <div className="grid gap-4 md:grid-cols-2">
        {PILLARS.map(({ icon: Icon, title, body }) => (
          <div
            key={title}
            className="rounded-xl border border-hairline bg-card p-4 shadow-card transition-colors hover:border-hairline-strong"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-lg bg-muted text-primary ring-1 ring-hairline">
                <Icon className="size-4" />
              </span>
              <h2 className="text-base font-semibold text-foreground">{title}</h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </div>
        ))}
      </div>

      {/* Quick Start */}
      <DemoFrame
        title="Quick Start"
        description="Import the Tailwind CSS v4 stylesheet once, then pull only the subpaths your app uses."
        badge="Tailwind v4"
        code={QUICKSTART_CODE}
      >
        <pre className="overflow-x-auto rounded-lg border border-hairline bg-window p-4 font-mono text-xs leading-relaxed text-foreground">
          <code>{QUICKSTART_CODE}</code>
        </pre>
      </DemoFrame>

      {/* Subpath Exports Table */}
      <DemoFrame
        title="Subpath Architecture"
        description="Every layer is independently tree-shakeable with strict TypeScript declarations."
        badge="ESM + .d.ts"
      >
        <div className="divide-y divide-hairline overflow-hidden rounded-lg border border-hairline">
          {SUBPATHS.map((entry) => (
            <div
              key={entry.path}
              className="flex flex-col gap-1 bg-panel px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <code className="font-mono text-xs font-semibold text-primary">{entry.path}</code>
              <span className="text-sm text-muted-foreground">{entry.role}</span>
            </div>
          ))}
        </div>
      </DemoFrame>
    </div>
  );
}
