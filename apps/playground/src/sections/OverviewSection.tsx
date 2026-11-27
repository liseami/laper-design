import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Clapperboard,
  Copy,
  Github,
  Play,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { CodeBlock, PixelLoader, StreamText, ThinkingTrace } from 'laper-design/ai';
import { Area, AreaChart, ChartTooltip, Grid, Sparkline, XAxis } from 'laper-design/charts';
import { HeroDotBackground } from 'laper-design/effects';
import { Button, SegmentedControl, Toggle } from 'laper-design/primitives';
import {
  EntityChip,
  Keycap,
  ReceiptDoubleRule,
  ReceiptHeader,
  ReceiptLine,
  ReceiptPaper,
  ReceiptSection,
  ReceiptSignedStub,
  ReceiptSpaced,
  ReceiptTear,
  ValuePill,
  receiptSerial,
} from 'laper-design/signature';
import { laperColors } from 'laper-design/tokens';
import type { SectionId } from './registry';

const REPO_URL = 'https://github.com/liseami/laper-design';

const INSTALL_COMMANDS = {
  bun: 'bun add laper-design framer-motion lucide-react',
  pnpm: 'pnpm add laper-design framer-motion lucide-react',
  npm: 'npm install laper-design framer-motion lucide-react',
} as const;

const INSTALL_SNIPPET = `# Core package + recommended peer dependencies
bun add laper-design framer-motion lucide-react

# Optional peer dependencies (install only what you import)
bun add @tanstack/react-table d3-scale d3-shape ogl react-day-picker`;

const SETUP_SNIPPET = `/* 1. src/index.css — Tailwind CSS v4 */
@import "tailwindcss";
@import "laper-design/styles";

/* 2. src/App.tsx — Pull only the subpaths you use */
import { GlobalCaretLayer } from "laper-design/caret";
import { TooltipProvider, GlobalTooltipLayer, Button } from "laper-design/primitives";
import { ReceiptPaper, ReceiptHeader, ReceiptTear, ReceiptSection } from "laper-design/signature";

export function App() {
  return (
    <TooltipProvider delayDuration={350}>
      <GlobalCaretLayer />
      <GlobalTooltipLayer />
      <Button variant="primary">Lock Shooting Script</Button>
    </TooltipProvider>
  );
}`;

const BENTO_CHART_DATA = [
  { day: 'Mon', shots: 18 },
  { day: 'Tue', shots: 29 },
  { day: 'Wed', shots: 25 },
  { day: 'Thu', shots: 42 },
  { day: 'Fri', shots: 38 },
  { day: 'Sat', shots: 56 },
];

const BENTO_SPARK = [14, 19, 17, 26, 31, 29, 44, 49, 56];

const BENTO_THINKING =
  'Checking Scene 14 pacing against Act II beat sheet. Dialogue carries exposition twice — trimming Elena’s opening line tightens the subtext by 14 seconds while preserving the harbor motif.';

const BENTO_STREAM =
  'Cut the exposition on line 18 and hold on the rain-streaked glass before the door opens.';

const SUBPATHS: ReadonlyArray<{
  path: string;
  role: string;
  target: SectionId;
}> = [
  { path: 'laper-design', role: 'Root barrel re-exporting core layers for rapid prototyping', target: 'overview' },
  { path: 'laper-design/styles', role: 'Tailwind v4 @theme tokens, light/dark surface ladder, squircles & shimmer CSS', target: 'surfaces' },
  { path: 'laper-design/tokens', role: '37-color Racing Green harmonic spectrum, honeycomb hue sort & smart contrast', target: 'colors' },
  { path: 'laper-design/motion', role: 'Critically-damped springs (ζ ≥ 1), zero-overshoot beziers, VARIANTS & CARET', target: 'motion' },
  { path: 'laper-design/caret', role: 'Zed-inspired 4-corner spring caret layer with data-caret="native" opt-out', target: 'motion' },
  { path: 'laper-design/utils', role: 'cn, emphasize, SSR-safe RENDER_CAPS, darkMode observer & shared frameLoop', target: 'overview' },
  { path: 'laper-design/hooks', role: 'useAsyncSubmit, useResizableWidth, useScrollEdges & useDomSelectionRect', target: 'primitives' },
  { path: 'laper-design/primitives', role: 'Radix-backed inputs, menus, buttons, toggles, tooltips, alerts & shell chrome', target: 'primitives' },
  { path: 'laper-design/signature', role: 'Receipt, Ticket, Keycap, WoolRope, CardEars, LetterPaper & RecordsTable', target: 'signature' },
  { path: 'laper-design/ai', role: 'ThinkingTrace, ToolTrace, GlideMenu, StreamText, PixelLoader & CodeBlock', target: 'ai' },
  { path: 'laper-design/effects', role: 'GeneratingOverlay, BlurText, LiquidGlass, Waves, Aurora & PrismaticBurst', target: 'effects-charts' },
  { path: 'laper-design/charts', role: 'Bayer-dithered Canvas Cartesian & Polar charts synced to theme RGB tokens', target: 'effects-charts' },
];

export interface OverviewSectionProps {
  onNavigate: (section: SectionId, anchor?: string) => void;
}

export function OverviewSection({ onNavigate }: OverviewSectionProps) {
  const [pkgMgr, setPkgMgr] = useState<'bun' | 'pnpm' | 'npm'>('bun');
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [quickTab, setQuickTab] = useState<'install' | 'setup'>('install');

  // Living Bento interactive states
  const [streamKey, setStreamKey] = useState(0);
  const [toggleCrdt, setToggleCrdt] = useState(true);
  const [toggleCaret, setToggleCaret] = useState(true);
  const [toggleDither, setToggleDither] = useState(false);

  const installCmd = INSTALL_COMMANDS[pkgMgr];

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText(installCmd);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1600);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  return (
    <div className="space-y-14">
      {/* ━━━ 01 · Flagship Full-Bleed Editorial Hero ━━━ */}
      <section className="relative isolate overflow-hidden rounded-2xl border border-hairline bg-background px-6 py-12 md:px-12 md:py-16">
        <HeroDotBackground />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-hairline bg-panel/90 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary shadow-2xs">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-tech-green" />
            LAPER DESIGN · v0.1.0 · MIT OPEN SOURCE
          </div>

          <h1 className="mt-5 text-[38px] font-semibold leading-[1.06] tracking-[-0.03em] text-foreground sm:text-[44px] md:text-[52px]">
            Tactile cinema &amp;
            <span className="block text-[var(--tech-green)]">editorial paper UI.</span>
          </h1>

          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground md:text-[16px]">
            Extracted from Laper&apos;s collaborative filmmaking and screenwriting studio. Warm
            paper surfaces, zero-overshoot springs (ζ&nbsp;≥&nbsp;1), and AI-native streaming
            primitives built on React 19, Radix UI, Framer Motion, and Tailwind CSS v4.
          </p>

          {/* Copyable Install Command + Primary CTAs */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="flex max-w-full items-center gap-2 rounded-xl border border-hairline-strong bg-panel py-1.5 pl-3 pr-1.5 shadow-card">
              <Terminal size={14} className="shrink-0 text-primary" />
              <code className="truncate font-mono text-[12.5px] text-foreground">
                {installCmd}
              </code>
              <button
                type="button"
                onClick={copyInstall}
                className="ml-1 inline-flex shrink-0 items-center gap-1 rounded-lg bg-muted px-2.5 py-1 text-[11px] font-medium text-foreground ring-1 ring-hairline transition-colors hover:bg-hover"
              >
                {copiedCmd ? (
                  <Check size={12} className="text-primary" />
                ) : (
                  <Copy size={12} className="text-muted-foreground" />
                )}
                {copiedCmd ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="inline-flex items-center gap-0.5 rounded-lg border border-hairline bg-panel p-0.5 font-mono text-[11px]">
              {(['bun', 'pnpm', 'npm'] as const).map((mgr) => (
                <button
                  key={mgr}
                  type="button"
                  onClick={() => setPkgMgr(mgr)}
                  className={
                    pkgMgr === mgr
                      ? 'rounded-md bg-sidebar-selected px-2 py-1 font-semibold text-foreground'
                      : 'rounded-md px-2 py-1 text-muted-foreground transition-colors hover:text-foreground'
                  }
                >
                  {mgr}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="medium"
              rightIcon={<ArrowUpRight />}
              onClick={() => onNavigate('signature')}
            >
              Explore Signature UI
            </Button>
            <Button
              variant="secondary"
              size="medium"
              leftIcon={<Github />}
              href={REPO_URL}
              external
            >
              GitHub Repository
            </Button>
            <span className="ml-1 hidden font-mono text-[11px] text-muted-foreground sm:inline">
              {laperColors.length} harmonic colors · 12 subpaths · zero-overshoot physics
            </span>
          </div>
        </div>
      </section>

      {/* ━━━ 02 · Interactive Living Bento Showcase ━━━ */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
              LIVE SPECIMENS
            </div>
            <h2 className="mt-1 text-[20px] font-semibold tracking-tight text-foreground md:text-[22px]">
              Interactive Living Bento
            </h2>
          </div>
          <p className="text-[13px] text-muted-foreground">
            Real components mounted live — click any card header to open its full gallery.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* Bento 1: Signed ReceiptPaper Call Sheet over Diagonal Stripes */}
          <article className="flex flex-col overflow-hidden rounded-card border border-border/60 bg-panel">
            <button
              type="button"
              onClick={() => onNavigate('signature')}
              className="group flex items-center justify-between border-b border-hairline bg-ticket-face px-5 py-3 text-left transition-colors hover:bg-hover"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-semibold text-primary">01</span>
                <span className="text-[13px] font-semibold text-foreground">
                  ReceiptPaper · Signed Call Sheet
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground group-hover:text-primary">
                Signature UI
                <ArrowUpRight size={13} />
              </span>
            </button>
            <div className="stage-striped flex flex-1 items-center justify-center p-6">
              <ReceiptPaper surface="paper" host="window" raised className="w-full max-w-[300px]">
                <ReceiptHeader
                  align="center"
                  icon={<Clapperboard size={15} className="text-primary" />}
                  title={<ReceiptSpaced centered>CALL SHEET</ReceiptSpaced>}
                  metaLeft={`NO. #${receiptSerial('reel-04')}`}
                  metaRight="STAGE B · 24FPS"
                />
                <ReceiptTear />
                <ReceiptSection>
                  <ReceiptLine label="Scene 14 — Harbor Pier" value="05:40 AM" strong />
                  <ReceiptLine label="Camera Package" value="ARRI 35mm" />
                  <ReceiptDoubleRule />
                  <ReceiptLine label="Crew Call" value="18 Units" strong />
                </ReceiptSection>
                <ReceiptTear />
                <ReceiptSection compact>
                  <ReceiptSignedStub
                    seed="laper-call-14"
                    caption="#014 · LOCKED DRAFT"
                    label="Director"
                    signer="K. Tanaka"
                    barcodeHeight={22}
                  />
                </ReceiptSection>
              </ReceiptPaper>
            </div>
          </article>

          {/* Bento 2: Live AI Reasoning + PixelLoader + StreamText */}
          <article className="flex flex-col overflow-hidden rounded-card border border-border/60 bg-panel">
            <div className="flex items-center justify-between border-b border-hairline bg-ticket-face px-5 py-3">
              <button
                type="button"
                onClick={() => onNavigate('ai')}
                className="group flex items-center gap-2 text-left"
              >
                <span className="font-mono text-[10px] font-semibold text-primary">02</span>
                <span className="text-[13px] font-semibold text-foreground group-hover:text-primary">
                  ThinkingTrace · PixelLoader · StreamText
                </span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStreamKey((k) => k + 1)}
                  className="inline-flex items-center gap-1 rounded-md bg-panel px-2 py-0.5 text-[11px] font-medium text-muted-foreground ring-1 ring-hairline transition-colors hover:bg-hover hover:text-foreground"
                >
                  <Play size={10} />
                  Replay
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('ai')}
                  aria-label="Open AI Primitives"
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-between gap-4 p-6">
              <div className="space-y-4">
                <ThinkingTrace
                  key={`think-${streamKey}`}
                  text={BENTO_THINKING}
                  streaming={false}
                  defaultExpanded
                  doneLabel="Analyzed subtext in 1.2s"
                />
                <div className="rounded-xl border border-hairline bg-ticket-face p-4 text-[13px] leading-relaxed text-foreground">
                  <StreamText
                    key={`stream-${streamKey}`}
                    text={BENTO_STREAM}
                    charsPerTick={2}
                    tickMs={16}
                    caret
                  />
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <EntityChip name="Elena Vance" />
                    <EntityChip name="Harbor Pier" />
                    <ValuePill tone="primary">−14s runtime</ValuePill>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-hairline bg-window px-3.5 py-2.5">
                <PixelLoader
                  variant="drive"
                  size="sm"
                  label="Rendering storyboard keyframes"
                  elapsed
                />
                <ValuePill tone="success">LIVE</ValuePill>
              </div>
            </div>
          </article>

          {/* Bento 3: Tactile Button + Toggle + Keycap Cluster */}
          <article className="flex flex-col overflow-hidden rounded-card border border-border/60 bg-panel">
            <button
              type="button"
              onClick={() => onNavigate('primitives')}
              className="group flex items-center justify-between border-b border-hairline bg-ticket-face px-5 py-3 text-left transition-colors hover:bg-hover"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-semibold text-primary">03</span>
                <span className="text-[13px] font-semibold text-foreground">
                  Tactile Controls · Button, Toggle &amp; Keycap
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground group-hover:text-primary">
                Primitives
                <ArrowUpRight size={13} />
              </span>
            </button>
            <div className="flex flex-1 flex-col justify-between gap-5 p-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  variant="primary"
                  size="medium"
                  leftIcon={<Sparkles />}
                  onClick={() => new Promise((r) => setTimeout(r, 900))}
                >
                  Generate Take
                </Button>
                <Button variant="prismatic" size="medium">
                  Prismatic
                </Button>
                <Button variant="secondary" size="medium">
                  Export FDX
                </Button>
                <Button variant="ink" size="medium">
                  Lock Cut
                </Button>
              </div>

              <div className="divide-y divide-hairline rounded-xl border border-hairline bg-ticket-face">
                <div className="flex items-center justify-between px-4 py-2.5">
                  <div>
                    <div className="text-[13px] font-medium text-foreground">Loro CRDT Sync</div>
                    <div className="text-[11px] text-muted-foreground">
                      Sub-millisecond conflict-free replication
                    </div>
                  </div>
                  <Toggle
                    checked={toggleCrdt}
                    onChange={setToggleCrdt}
                    size="base"
                    aria-label="Toggle Loro CRDT Sync"
                  />
                </div>
                <div className="flex items-center justify-between px-4 py-2.5">
                  <div>
                    <div className="text-[13px] font-medium text-foreground">
                      4-Corner Spring Caret
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Critically damped tracking (ζ = 1.00)
                    </div>
                  </div>
                  <Toggle
                    checked={toggleCaret}
                    onChange={setToggleCaret}
                    size="base"
                    aria-label="Toggle Spring Caret"
                  />
                </div>
                <div className="flex items-center justify-between px-4 py-2.5">
                  <div>
                    <div className="text-[13px] font-medium text-foreground">
                      Bayer Dither Bloom
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Hover glow on Canvas series
                    </div>
                  </div>
                  <Toggle
                    checked={toggleDither}
                    onChange={setToggleDither}
                    size="sm"
                    aria-label="Toggle Dither Bloom"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Keycap color="var(--primary)">⌘K</Keycap>
                <Keycap color="#00A78E">SHIFT ⏎</Keycap>
                <Keycap color="#E65100">24 FPS</Keycap>
                <Keycap color="#1565C0">35MM</Keycap>
                <Keycap color="#5E35B1">SYNCED</Keycap>
                <span className="ml-auto font-mono text-[11px] text-muted-foreground">
                  4 surfaces from 1 hue
                </span>
              </div>
            </div>
          </article>

          {/* Bento 4: Live Dither-Kit AreaChart + Sparkline + ValuePill */}
          <article className="flex flex-col overflow-hidden rounded-card border border-border/60 bg-panel">
            <button
              type="button"
              onClick={() => onNavigate('effects-charts')}
              className="group flex items-center justify-between border-b border-hairline bg-ticket-face px-5 py-3 text-left transition-colors hover:bg-hover"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-semibold text-primary">04</span>
                <span className="text-[13px] font-semibold text-foreground">
                  Dither-Kit Charts · AreaChart &amp; Sparkline
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground group-hover:text-primary">
                Effects &amp; Charts
                <ArrowUpRight size={13} />
              </span>
            </button>
            <div className="flex flex-1 flex-col justify-between gap-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[12px] font-medium text-muted-foreground">
                    Weekly Shots Rendered
                  </div>
                  <div className="mt-0.5 flex items-baseline gap-2">
                    <span className="font-number text-[24px] font-bold tracking-tight text-foreground">
                      208
                    </span>
                    <ValuePill tone="success">+38.4%</ValuePill>
                    <ValuePill tone="neutral">Bayer 4×4</ValuePill>
                  </div>
                </div>
                <div className="h-9 w-28">
                  <Sparkline data={BENTO_SPARK} color="green" />
                </div>
              </div>

              <div className="h-48 w-full">
                <AreaChart
                  data={BENTO_CHART_DATA}
                  config={{
                    shots: { label: 'Shots Rendered', color: 'green' },
                  }}
                >
                  <Grid horizontal />
                  <XAxis dataKey="day" />
                  <Area dataKey="shots" />
                  <ChartTooltip />
                </AreaChart>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* ━━━ 03 · Clean 2-Tab Quick Start (Zero Duplicate Code Blocks!) ━━━ */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
              QUICK START
            </div>
            <h2 className="mt-1 text-[20px] font-semibold tracking-tight text-foreground md:text-[22px]">
              Two Steps to Warm Paper
            </h2>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Import the Tailwind CSS v4 stylesheet once — every subpath is strictly typed and
              independently tree-shakeable.
            </p>
          </div>
          <SegmentedControl
            items={[
              { value: 'install', label: '1. Install' },
              { value: 'setup', label: '2. CSS & Usage' },
            ]}
            value={quickTab}
            onChange={(v) => setQuickTab(v === 'setup' ? 'setup' : 'install')}
          />
        </div>

        <CodeBlock
          code={quickTab === 'install' ? INSTALL_SNIPPET : SETUP_SNIPPET}
          filename={quickTab === 'install' ? 'terminal' : 'src/index.css + App.tsx'}
          language={quickTab === 'install' ? 'bash' : 'tsx'}
          className="specimen-code rounded-card"
        />
      </section>

      {/* ━━━ 04 · 12-Subpath Architecture Matrix ━━━ */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
              PACKAGE ARCHITECTURE
            </div>
            <h2 className="mt-1 text-[20px] font-semibold tracking-tight text-foreground md:text-[22px]">
              12 Tree-Shakeable Subpaths
            </h2>
          </div>
          <span className="rounded-md bg-muted px-2 py-1 font-mono text-[11px] text-muted-foreground ring-1 ring-hairline">
            ESM + Strict .d.ts
          </span>
        </div>

        <div className="grid gap-2.5 md:grid-cols-2">
          {SUBPATHS.map((entry, idx) => (
            <button
              key={entry.path}
              type="button"
              onClick={() => onNavigate(entry.target)}
              className="group flex items-start justify-between gap-3 rounded-xl border border-hairline bg-ticket-face px-4 py-3.5 text-left transition-colors hover:border-hairline-strong hover:bg-hover"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-rail-glyph tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <code className="font-mono text-[12.5px] font-semibold text-primary">
                    {entry.path}
                  </code>
                </div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                  {entry.role}
                </p>
              </div>
              <ArrowUpRight
                size={14}
                className="mt-0.5 shrink-0 text-rail-glyph transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
              />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
