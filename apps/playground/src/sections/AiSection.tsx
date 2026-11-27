import { useEffect, useMemo, useState } from 'react';
import {
  Clapperboard,
  FileSearch,
  Film,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  Wand2,
  Wrench,
} from 'lucide-react';
import {
  CodeBlock,
  GlideMenu,
  GlideMenuRow,
  PixelLoader,
  ShimmerText,
  StreamText,
  ThinkingTrace,
  ToolTrace,
  type PixelLoaderSize,
  type PixelLoaderVariant,
  type ToolTraceItem,
} from 'laper-design/ai';
import { Button, SegmentedControl, Toggle } from 'laper-design/primitives';
import { EntityChip, ValuePill } from 'laper-design/signature';
import { SectionHeader, Specimen } from '../components/Specimen';

/* ═══════════════════════════════════════════════════════════════════════════
 * Screenplay Co-Pilot Turn Fixtures
 * ═══════════════════════════════════════════════════════════════════════════ */

const USER_PROMPT =
  'Tighten the subtext in INT. RAINY DINER — NIGHT. Keep Elena evasive about the ledger until the waitress pours the second cup.';

const REASONING_TEXT = `Reading INT. RAINY DINER — NIGHT (SC-07, 42 lines).
1. Elena currently explains the harbor ledger outright on beat 2 — too on-the-nose for Act II tension.
2. Delay the ledger disclosure until the waitress refills the porcelain cup; let the brass chronometer on the formica counter carry the visual threat.
3. Trim 22 words of exposition from Marcus's interrogation while keeping the rain-on-neon cadence intact.`;

const RESPONSE_TEXT =
  'Tightened SC-07 by cutting 22 words of direct exposition and shifting the ledger reveal onto the second coffee pour. Elena now deflects Marcus with a glance toward the brass chronometer, letting the silence carry the accusation before the waitress steps between them.';

const PIXEL_VARIANTS: readonly PixelLoaderVariant[] = ['drive', 'dots', 'orbit', 'equalizer'];

const PIXEL_ACCENTS = [
  { label: 'Foreground', color: 'var(--foreground)' },
  { label: 'Theme Primary', color: 'var(--primary)' },
  { label: 'Cobalt', color: '#1565C0' },
  { label: 'Amber', color: '#E65100' },
  { label: 'Plum', color: '#7B1FA2' },
] as const;

const GLIDE_COMMANDS = [
  {
    id: 'subtext',
    icon: Sparkles,
    label: 'Tighten Dialogue Subtext',
    shortcut: '⌘⇧S',
    prompt: 'Trim on-the-nose exposition and push unspoken motive into physical business.',
  },
  {
    id: 'continuity',
    icon: Wrench,
    label: 'Audit Prop Continuity',
    shortcut: '⌘⇧C',
    prompt: 'Cross-check brass chronometer, ledger, and wardrobe state across Acts I–III.',
  },
  {
    id: 'shots',
    icon: Clapperboard,
    label: 'Generate Atomic Shot List',
    shortcut: '⌘⇧B',
    prompt: 'Break the active scene heading into 35mm blocking beats and camera coverage.',
  },
  {
    id: 'pacing',
    icon: Film,
    label: 'Analyze Beat Pacing',
    shortcut: '⌘⇧P',
    prompt: 'Measure dialogue-to-action ratio and flag flat middle-act stretches.',
  },
  {
    id: 'fountain',
    icon: Terminal,
    label: 'Export Fountain Diff',
    shortcut: '⌘⇧E',
    prompt: 'Produce clean line-by-line screenplay patch ready for table-read review.',
  },
] as const;

const CODE_SNIPPETS: Record<'tsx' | 'css' | 'bash', { filename: string; code: string }> = {
  tsx: {
    filename: 'AgentTurn.tsx',
    code: `import { ThinkingTrace, ToolTrace, StreamText, PixelLoader } from 'laper-design/ai';
import { EntityChip, ValuePill } from 'laper-design/signature';

export function AgentTurn({ reasoning, tools, reply, streaming }: Props) {
  return (
    <div className="space-y-3">
      {streaming && <PixelLoader variant="drive" size="sm" label="Synthesizing pass..." elapsed />}
      <ThinkingTrace text={reasoning} streaming={streaming} activeLabel="Reasoning..." />
      <ToolTrace items={tools} summaryLabel="Executed 3 screenplay tools" />
      <p className="text-sm leading-relaxed text-foreground">
        <StreamText text={reply} live streaming={streaming} />
      </p>
      <div className="flex items-center gap-1.5">
        <EntityChip name="Elena Vance" color="#1a4a35" />
        <ValuePill tone="success">−22 words</ValuePill>
      </div>
    </div>
  );
}`,
  },
  css: {
    filename: 'tokens.css',
    code: `@custom-variant dark (&:where(.dark, .dark *));

:root {
  --background: #fefdfc;
  --window: #f1efec;
  --panel: #ffffff;
  --primary: #1a4a35;
  --tech-green: #15803d;
  --hairline: color-mix(in srgb, var(--foreground) 9%, transparent);
}

.dark {
  --background: #141413;
  --window: #0d0d0c;
  --panel: #1a1a18;
  --primary: #34b374;
}`,
  },
  bash: {
    filename: 'publish-cut.sh',
    code: `#!/usr/bin/env bash
set -euo pipefail

# Lock screenplay revision & verify workspace build
bun run typecheck
bun run build

# Tag shooting draft snapshot
git tag -a "cut-sc07-v2.4" -m "Tighten subtext in INT. RAINY DINER — NIGHT"
echo "Reel 04 ready for screening."`,
  },
};

const STAGE_CODE = `import { ThinkingTrace, ToolTrace, StreamText, PixelLoader, ShimmerText } from 'laper-design/ai';

<PixelLoader variant="drive" size="sm" label="Synthesizing screenplay pass..." elapsed />
<ThinkingTrace text={reasoning} streaming={phase === 'thinking'} />
<ToolTrace items={tools} summaryLabel="Completed 3 screenplay tools" />
<StreamText text={reply} live streaming={phase === 'responding'} />`;

const PIXEL_CODE = `import { PixelLoader, ShimmerText } from 'laper-design/ai';

<PixelLoader variant="drive" size="md" label="Analyzing beats..." elapsed />
<PixelLoader variant="dots" size="md" />
<PixelLoader variant="orbit" size="md" />
<PixelLoader variant="equalizer" size="md" />`;

const GLIDE_CODE = `import { GlideMenu, GlideMenuRow } from 'laper-design/ai';

<GlideMenu className="rounded-xl border border-hairline bg-background p-1.5">
  <GlideMenuRow onClick={() => run('subtext')}>Tighten Dialogue Subtext</GlideMenuRow>
  <GlideMenuRow onClick={() => run('continuity')}>Audit Prop Continuity</GlideMenuRow>
</GlideMenu>`;

const CODEBLOCK_CODE = `import { CodeBlock } from 'laper-design/ai';

<CodeBlock
  filename="AgentTurn.tsx"
  language="tsx"
  lineNumbers
  code={sourceCode}
  onCopy={() => console.log('Copied to clipboard')}
/>`;

/* ═══════════════════════════════════════════════════════════════════════════
 * Section
 * ═══════════════════════════════════════════════════════════════════════════ */

const REASONING_LEN = REASONING_TEXT.length;
const RESPONSE_LEN = RESPONSE_TEXT.length;
// Timeline ticks: 0..REASONING_LEN (thinking), +45 ticks (tools), +RESPONSE_LEN (response)
const TOOLS_PHASE_TICKS = 45;
const TOTAL_TICKS = REASONING_LEN + TOOLS_PHASE_TICKS + RESPONSE_LEN;

export function AiSection() {
  // 01 Mini Studio Agent Conversation Stage
  const [runId, setRunId] = useState(1);
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<'1x' | '2x'>('1x');

  useEffect(() => {
    if (paused || tick >= TOTAL_TICKS) return undefined;
    const stepSize = speed === '2x' ? 7 : 3;
    const intervalMs = 36;
    const timer = window.setInterval(() => {
      setTick((prev) => Math.min(TOTAL_TICKS, prev + stepSize));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [paused, speed, tick, runId]);

  const handleReplay = () => {
    setTick(0);
    setPaused(false);
    setRunId((n) => n + 1);
  };

  const phase: 'thinking' | 'tools' | 'responding' | 'done' =
    tick < REASONING_LEN
      ? 'thinking'
      : tick < REASONING_LEN + TOOLS_PHASE_TICKS
        ? 'tools'
        : tick < TOTAL_TICKS
          ? 'responding'
          : 'done';

  const reasoningSlice = REASONING_TEXT.slice(0, Math.min(REASONING_LEN, tick));
  const toolsProgress = Math.max(0, tick - REASONING_LEN);
  const responseSlice =
    tick > REASONING_LEN + TOOLS_PHASE_TICKS
      ? RESPONSE_TEXT.slice(0, tick - REASONING_LEN - TOOLS_PHASE_TICKS)
      : '';

  const toolItems = useMemo<ToolTraceItem[]>(() => {
    const readStatus =
      phase === 'thinking'
        ? 'stopped'
        : toolsProgress < 15
          ? 'running'
          : 'done';
    const subtextStatus =
      toolsProgress < 15
        ? 'stopped'
        : toolsProgress < 30
          ? 'running'
          : 'done';
    const patchStatus =
      toolsProgress < 30
        ? 'stopped'
        : toolsProgress < TOOLS_PHASE_TICKS
          ? 'running'
          : 'done';

    return [
      {
        id: 'read_scene',
        icon: <FileSearch className="size-3.5" />,
        label: 'read_scene',
        secondary: 'INT. RAINY DINER — NIGHT · SC-07',
        status: readStatus,
      },
      {
        id: 'analyze_subtext',
        icon: <Film className="size-3.5" />,
        label: 'analyze_subtext',
        secondary: 'Elena / Marcus · 6 beats',
        status: subtextStatus,
      },
      {
        id: 'patch_dialogue',
        icon: <Wand2 className="size-3.5" />,
        label: 'patch_dialogue',
        secondary: '−22 words · +subtext',
        status: patchStatus,
      },
    ];
  }, [phase, toolsProgress]);

  // 02 PixelLoader Studio
  const [loaderSize, setLoaderSize] = useState<PixelLoaderSize>('md');
  const [loaderAccent, setLoaderAccent] = useState<string>(PIXEL_ACCENTS[1].color);
  const [showElapsed, setShowElapsed] = useState(true);

  // 03 GlideMenu
  const [activeCommandId, setActiveCommandId] = useState<string>(GLIDE_COMMANDS[0].id);
  const activeCommand = GLIDE_COMMANDS.find((c) => c.id === activeCommandId) ?? GLIDE_COMMANDS[0];

  // 04 CodeBlock
  const [codeLang, setCodeLang] = useState<'tsx' | 'css' | 'bash'>('tsx');
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const [copyFeedback, setCopyFeedback] = useState('Click Copy in the header to test clipboard feedback');

  return (
    <div className="space-y-12">
      <SectionHeader
        eyebrow="07 · AI NATIVE"
        title="AI & Agent Stream"
        description="Streaming reasoning disclosures, live tool-execution traces, blur-tail token reveals, CSS pixel loaders, gliding action rails, and syntax-colored code blocks."
        importPath="laper-design/ai"
        stats={[
          { label: 'AI Primitives', value: '7' },
          { label: 'CSS Loaders', value: '4 Motifs' },
          { label: 'Stream Engine', value: 'Blur-Tail' },
        ]}
      />

      {/* ━━━ 01 · Mini Studio Agent Conversation Stage ━━━ */}
      <Specimen
        id="ai-agent-stage"
        index="01"
        title="Studio Agent Conversation Stage"
        subtitle="Full screenplay co-pilot turn combining PixelLoader, ShimmerText, ThinkingTrace auto-disclosure, multi-step ToolTrace, StreamText blur-tail, and inline entity citations."
        importPath="laper-design/ai"
        surface="window"
        code={STAGE_CODE}
        controls={
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              value={speed}
              onChange={(v) => setSpeed(v as '1x' | '2x')}
              items={[
                { value: '1x', label: '1x' },
                { value: '2x', label: '2x' },
              ]}
            />
            <Button
              variant="secondary"
              size="small"
              leftIcon={paused ? <Play className="size-3" /> : <Pause className="size-3" />}
              onClick={() => {
                if (tick >= TOTAL_TICKS) {
                  handleReplay();
                } else {
                  setPaused((p) => !p);
                }
              }}
            >
              {paused ? 'Resume' : 'Pause'}
            </Button>
            <Button
              variant="primary"
              size="small"
              leftIcon={<RotateCcw className="size-3" />}
              onClick={handleReplay}
            >
              Replay
            </Button>
          </div>
        }
      >
        <div className="mx-auto max-w-2xl space-y-5">
          {/* User Prompt Bubble */}
          <div className="flex justify-end">
            <div className="max-w-[85%] rounded-2xl rounded-br-md border border-hairline bg-panel px-4 py-3 text-sm leading-relaxed text-foreground shadow-xs">
              {USER_PROMPT}
            </div>
          </div>

          {/* Assistant Turn Card */}
          <div className="space-y-4 rounded-2xl border border-hairline bg-panel p-5">
            {/* Live Wait / Status Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
              {phase !== 'done' ? (
                <div className="flex flex-wrap items-center gap-3">
                  <PixelLoader
                    key={`loader-${runId}`}
                    variant="drive"
                    size="sm"
                    label={
                      phase === 'thinking'
                        ? 'Reasoning through subtext...'
                        : phase === 'tools'
                          ? 'Applying screenplay tools...'
                          : 'Streaming revision notes...'
                    }
                    elapsed
                  />
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <Sparkles className="size-3.5 text-primary" />
                  <span>Co-pilot pass complete</span>
                </div>
              )}

              {phase !== 'done' ? (
                <ShimmerText text="DeepSeek Reasoner · SC-07" className="font-mono text-xs" />
              ) : (
                <span className="font-mono text-xs text-muted-foreground">3 tools · −22 words</span>
              )}
            </div>

            {/* ThinkingTrace (auto-expands during thinking, collapses on settle) */}
            <ThinkingTrace
              key={`thinking-${runId}`}
              text={reasoningSlice}
              streaming={phase === 'thinking'}
              activeLabel="Reasoning through subtext..."
              doneLabel="Thought for 2.4s"
            />

            {/* Multi-step ToolTrace */}
            {phase !== 'thinking' && (
              <ToolTrace
                key={`tools-${runId}`}
                items={toolItems}
                summaryLabel={
                  phase === 'tools'
                    ? 'Executing screenplay tools...'
                    : 'Completed 3 screenplay tools'
                }
              />
            )}

            {/* Final StreamText Reply + Entity/Value Citations */}
            {responseSlice.length > 0 && (
              <div className="space-y-3 pt-1">
                <p className="m-0 text-sm leading-relaxed text-foreground">
                  <StreamText
                    text={responseSlice}
                    live
                    streaming={phase === 'responding'}
                    caret={phase === 'responding'}
                  />
                </p>

                {phase === 'done' && (
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-hairline pt-3">
                    <EntityChip name="Elena Vance" color="var(--primary)" />
                    <EntityChip name="Rainy Diner" color="#1565C0" />
                    <ValuePill tone="primary">SC-07</ValuePill>
                    <ValuePill tone="success">−22 words</ValuePill>
                    <ValuePill tone="warning">2 beats tightened</ValuePill>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </Specimen>

      {/* ━━━ 02 · PixelLoader Studio ━━━ */}
      <Specimen
        id="ai-pixel-loader"
        index="02"
        title="PixelLoader & ShimmerText Studio"
        subtitle="Four pure-CSS compositor-friendly pixel motifs (drive, dots, orbit, equalizer) with adaptive size, currentColor tinting, and live elapsed timer."
        importPath="laper-design/ai"
        surface="panel"
        code={PIXEL_CODE}
        controls={
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              {PIXEL_ACCENTS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setLoaderAccent(item.color)}
                  title={item.label}
                  aria-label={`Set loader color ${item.label}`}
                  className={`size-4 rounded-full transition-transform hover:scale-110 ${
                    loaderAccent === item.color
                      ? 'scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-panel'
                      : 'ring-1 ring-black/20'
                  }`}
                  style={{ backgroundColor: item.color }}
                />
              ))}
            </div>
            <SegmentedControl
              value={loaderSize}
              onChange={(v) => setLoaderSize(v as PixelLoaderSize)}
              items={[
                { value: 'sm', label: 'sm' },
                { value: 'md', label: 'md' },
                { value: 'lg', label: 'lg' },
              ]}
            />
            <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
              <Toggle
                size="sm"
                checked={showElapsed}
                onChange={setShowElapsed}
                aria-label="Toggle elapsed timer"
              />
              <span>Elapsed</span>
            </label>
          </div>
        }
      >
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {PIXEL_VARIANTS.map((variant) => (
              <div
                key={variant}
                className="flex flex-col items-center justify-center gap-3 rounded-xl border border-hairline bg-background px-4 py-6"
              >
                <div style={{ color: loaderAccent }}>
                  <PixelLoader
                    variant={variant}
                    size={loaderSize}
                    elapsed={showElapsed}
                    className="text-current"
                  />
                </div>
                <code className="font-mono text-xs text-muted-foreground">{variant}</code>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-hairline bg-background px-4 py-3">
            <div style={{ color: loaderAccent }}>
              <PixelLoader
                variant="orbit"
                size={loaderSize}
                label="Cross-referencing 42 beat cards..."
                elapsed={showElapsed}
                className="text-current"
              />
            </div>
            <ShimmerText text="Checking dialogue rhythm & camera cues..." className="text-sm font-medium" />
          </div>
        </div>
      </Specimen>

      {/* ━━━ 03 · GlideMenu Interactive Action Rail ━━━ */}
      <Specimen
        id="ai-glide-menu"
        index="03"
        title="GlideMenu Action Rail"
        subtitle="Single shared highlight plane glides smoothly across command rows on pointer hover or keyboard focus."
        importPath="laper-design/ai"
        surface="panel"
        code={GLIDE_CODE}
      >
        <div className="grid items-start gap-6 md:grid-cols-[300px_1fr]">
          <GlideMenu className="rounded-xl border border-hairline bg-background p-1.5">
            {GLIDE_COMMANDS.map((cmd) => {
              const Icon = cmd.icon;
              const isSelected = cmd.id === activeCommand.id;
              return (
                <GlideMenuRow
                  key={cmd.id}
                  onClick={() => setActiveCommandId(cmd.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                    isSelected ? 'font-medium text-foreground' : 'text-foreground/85'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="size-3.5 shrink-0 text-primary" />
                    <span className="truncate">{cmd.label}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                    {cmd.shortcut}
                  </span>
                </GlideMenuRow>
              );
            })}
          </GlideMenu>

          <div className="flex h-full flex-col justify-between gap-4 rounded-xl border border-hairline bg-background p-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-primary">
                  Active Command Spec
                </span>
                <ValuePill tone="neutral">{activeCommand.shortcut}</ValuePill>
              </div>
              <h4 className="text-base font-semibold text-foreground">{activeCommand.label}</h4>
              <p className="text-sm leading-relaxed text-muted-foreground">{activeCommand.prompt}</p>
            </div>
            <div className="text-xs text-muted-foreground">
              Move your pointer or press <code className="font-mono text-foreground">Tab</code> across the rows to observe the zero-jank gliding backdrop.
            </div>
          </div>
        </div>
      </Specimen>

      {/* ━━━ 04 · CodeBlock Syntax & Copy Specimen ━━━ */}
      <Specimen
        id="ai-codeblock"
        index="04"
        title="CodeBlock"
        subtitle="Zero-dependency regex tokenizer, optional line-number gutter, filename header, and animated clipboard copy feedback."
        importPath="laper-design/ai"
        surface="panel"
        code={CODEBLOCK_CODE}
        controls={
          <div className="flex flex-wrap items-center gap-3">
            <SegmentedControl
              value={codeLang}
              onChange={(v) => setCodeLang(v as 'tsx' | 'css' | 'bash')}
              items={[
                { value: 'tsx', label: 'tsx' },
                { value: 'css', label: 'css' },
                { value: 'bash', label: 'bash' },
              ]}
            />
            <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
              <Toggle
                size="sm"
                checked={showLineNumbers}
                onChange={setShowLineNumbers}
                aria-label="Toggle line numbers"
              />
              <span>Line numbers</span>
            </label>
          </div>
        }
      >
        <div className="space-y-3">
          <CodeBlock
            filename={CODE_SNIPPETS[codeLang].filename}
            language={codeLang}
            code={CODE_SNIPPETS[codeLang].code}
            lineNumbers={showLineNumbers}
            onCopy={() =>
              setCopyFeedback(`Copied ${CODE_SNIPPETS[codeLang].filename} to clipboard`)
            }
          />
          <div className="font-mono text-xs text-muted-foreground">{copyFeedback}</div>
        </div>
      </Specimen>
    </div>
  );
}
