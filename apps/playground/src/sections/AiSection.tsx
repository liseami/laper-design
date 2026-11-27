import { useEffect, useState } from 'react';
import {
  FileSearch,
  Film,
  Play,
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
  type PixelLoaderVariant,
  type ToolTraceItem,
} from 'laper-design/ai';
import { Button } from 'laper-design/primitives';
import { DemoFrame } from '../components/DemoFrame';

const FULL_REASONING = `Checking continuity between Scene 01 (Harbor Pier) and Scene 04 (Observatory Roof).
1. Elena carries the brass pocket chronometer introduced in beat 2.
2. Lighting shifts from pre-dawn sodium vapor to moonlit cobalt rim light.
3. Recommend tightening the transition dialogue by two beats before the foghorn cue so pacing holds at 112 seconds.`;

const SAMPLE_CODE = `import { ThinkingTrace, ToolTrace, StreamText } from 'laper-design/ai';

export function AgentResponse({ reasoning, tools, streaming }: Props) {
  return (
    <div className="space-y-3">
      <ThinkingTrace text={reasoning} streaming={streaming} />
      <ToolTrace items={tools} summaryLabel="Inspected 3 script nodes" />
      <StreamText text="Scene continuity verified." live streaming={streaming} />
    </div>
  );
}`;

const PIXEL_VARIANTS: readonly PixelLoaderVariant[] = ['drive', 'dots', 'orbit', 'equalizer'];

export function AiSection() {
  const [runId, setRunId] = useState(1);
  const [chars, setChars] = useState(FULL_REASONING.length);
  const [streaming, setStreaming] = useState(false);
  const [step, setStep] = useState(3);
  const [streamKey, setStreamKey] = useState(0);
  const [selectedAction, setSelectedAction] = useState('Analyze Pacing');

  useEffect(() => {
    if (runId === 1) return;
    setChars(0);
    setStreaming(true);
    setStep(0);

    const timer = window.setInterval(() => {
      setChars((prev) => {
        const next = Math.min(FULL_REASONING.length, prev + 14);
        if (next >= FULL_REASONING.length) {
          window.clearInterval(timer);
          setStreaming(false);
          setStep(3);
        } else if (next > FULL_REASONING.length * 0.65) {
          setStep(2);
        } else if (next > FULL_REASONING.length * 0.3) {
          setStep(1);
        }
        return next;
      });
    }, 55);

    return () => window.clearInterval(timer);
  }, [runId]);

  const toolItems: ToolTraceItem[] = [
    {
      id: 'read-scenes',
      icon: <FileSearch className="size-3.5" />,
      label: 'Read scene headings',
      secondary: 'SC-01 .. SC-05',
      status: step >= 1 ? 'done' : 'running',
    },
    {
      id: 'check-props',
      icon: <Film className="size-3.5" />,
      label: 'Cross-check prop continuity',
      secondary: 'Brass Chronometer',
      status: step >= 2 ? 'done' : step === 1 ? 'running' : 'stopped',
    },
    {
      id: 'suggest-beat',
      icon: <Wand2 className="size-3.5" />,
      label: 'Draft beat revision',
      secondary: '−14 words',
      status: step >= 3 ? 'done' : step === 2 ? 'running' : 'stopped',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Live AI Agent Trace Bench */}
      <DemoFrame
        title="ThinkingTrace & ToolTrace"
        description="Auto-expands with shimmer while streaming, settles cleanly on completion, and groups tool calls in a GlideMenu."
        badge="ThinkingTrace · ToolTrace"
        actions={
          <Button
            variant="primary"
            size="small"
            leftIcon={<Play className="size-3" />}
            onClick={() => setRunId((n) => n + 1)}
          >
            Replay Stream
          </Button>
        }
      >
        <div className="max-w-2xl space-y-3">
          <ThinkingTrace
            text={FULL_REASONING.slice(0, chars)}
            streaming={streaming}
            defaultExpanded
          />
          <ToolTrace
            items={toolItems}
            summaryLabel={streaming ? 'Running continuity tools...' : 'Completed 3 continuity checks'}
          />
        </div>
      </DemoFrame>

      {/* StreamText & ShimmerText */}
      <div className="grid gap-4 lg:grid-cols-2">
        <DemoFrame
          title="StreamText (Blur-Tail Reveal)"
          description="Reveals incoming tokens with a soft optical blur frontier and an inline blinking caret."
          badge="StreamText"
          actions={
            <Button
              variant="secondary"
              size="small"
              leftIcon={<Play className="size-3" />}
              onClick={() => setStreamKey((k) => k + 1)}
            >
              Replay
            </Button>
          }
        >
          <div className="min-h-[84px] rounded-xl border border-hairline bg-ticket-face p-4 text-sm leading-relaxed text-foreground">
            <StreamText
              key={streamKey}
              text="The camera glides across the wet cobblestones, lingering on the brass chronometer before tilting up into the harbor mist."
              charsPerTick={2}
              tickMs={28}
            />
          </div>
        </DemoFrame>

        <DemoFrame
          title="ShimmerText & PixelLoader"
          description="Compositor-friendly shimmer status labels and 4 pure-CSS pixel loader motifs."
          badge="ShimmerText · PixelLoader"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4 rounded-lg border border-hairline bg-ticket-face px-3.5 py-2.5 text-sm font-medium">
              <ShimmerText text="Synthesizing scene beats..." />
              <span className="text-border">·</span>
              <ShimmerText text="Checking character arcs..." />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {PIXEL_VARIANTS.map((variant) => (
                <div
                  key={variant}
                  className="flex flex-col items-center gap-2 rounded-lg border border-hairline bg-ticket-face py-3"
                >
                  <PixelLoader variant={variant} size="md" />
                  <code className="font-mono text-xs text-muted-foreground">{variant}</code>
                </div>
              ))}
            </div>
          </div>
        </DemoFrame>
      </div>

      {/* GlideMenu & CodeBlock */}
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <DemoFrame
          title="GlideMenu"
          description="Single sliding highlight plane glides across rows on hover and keyboard focus."
          badge="GlideMenu"
        >
          <GlideMenu className="rounded-xl border border-hairline bg-ticket-face p-1.5">
            {[
              { icon: Sparkles, label: 'Analyze Pacing' },
              { icon: Wrench, label: 'Audit Continuity' },
              { icon: Film, label: 'Generate Shot List' },
              { icon: Terminal, label: 'Export JSON Outline' },
            ].map(({ icon: Icon, label }) => (
              <GlideMenuRow
                key={label}
                onClick={() => setSelectedAction(label)}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-foreground"
              >
                <Icon className="size-3.5 text-primary" />
                <span>{label}</span>
              </GlideMenuRow>
            ))}
          </GlideMenu>
          <div className="mt-2.5 text-xs text-muted-foreground">
            Selected: <strong className="text-foreground">{selectedAction}</strong>
          </div>
        </DemoFrame>

        <DemoFrame
          title="CodeBlock"
          description="Token-colored code surface with line numbers, filename header, and clipboard feedback."
          badge="CodeBlock"
        >
          <CodeBlock code={SAMPLE_CODE} filename="AgentResponse.tsx" language="tsx" />
        </DemoFrame>
      </div>
    </div>
  );
}
