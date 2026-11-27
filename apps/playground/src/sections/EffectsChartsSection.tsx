import { useState } from 'react';
import { Play, Sparkles } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  ChartTooltip,
  Grid,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  Radar,
  RadarChart,
  RadarFrame,
  Sparkline,
  XAxis,
  YAxis,
} from 'laper-design/charts';
import {
  Aurora,
  BlurText,
  DotGrid,
  GeneratingOverlay,
  LiquidGlass,
  PrismaticBurst,
  ShinyText,
} from 'laper-design/effects';
import { Button } from 'laper-design/primitives';
import { DemoFrame } from '../components/DemoFrame';

const MONTHLY_SCENES = [
  { month: 'Jan', scenes: 24, shots: 82 },
  { month: 'Feb', scenes: 31, shots: 108 },
  { month: 'Mar', scenes: 28, shots: 96 },
  { month: 'Apr', scenes: 42, shots: 144 },
  { month: 'May', scenes: 39, shots: 132 },
  { month: 'Jun', scenes: 54, shots: 186 },
];

const BUDGET_SLICES = [
  { dept: 'Camera', amount: 34 },
  { dept: 'Art', amount: 24 },
  { dept: 'Sound', amount: 18 },
  { dept: 'Lighting', amount: 15 },
  { dept: 'VFX', amount: 9 },
];

const PACING_RADAR = [
  { axis: 'Tension', act1: 58, act3: 92 },
  { axis: 'Dialogue', act1: 82, act3: 64 },
  { axis: 'Visuals', act1: 74, act3: 95 },
  { axis: 'Sound', act1: 66, act3: 88 },
  { axis: 'Tempo', act1: 54, act3: 90 },
];

const SPARK_SERIES = [12, 18, 15, 24, 29, 26, 38, 42, 40, 51, 58];

export function EffectsChartsSection() {
  const [blurKey, setBlurKey] = useState(0);
  const [genColor, setGenColor] = useState('#1a4a35');
  const [webglMode, setWebglMode] = useState<'off' | 'aurora' | 'prismatic'>('off');
  const [chartReplay, setChartReplay] = useState(0);

  return (
    <div className="space-y-6">
      {/* Text Effects: BlurText & ShinyText */}
      <div className="grid gap-4 lg:grid-cols-2">
        <DemoFrame
          title="BlurText"
          description="Staggered word or character reveal with automatic WebKit blur reduction."
          badge="BlurText"
          actions={
            <Button
              variant="secondary"
              size="small"
              leftIcon={<Play className="size-3" />}
              onClick={() => setBlurKey((k) => k + 1)}
            >
              Replay
            </Button>
          }
        >
          <div className="flex min-h-[88px] items-center rounded-xl border border-hairline bg-ticket-face px-5 py-4">
            <BlurText
              key={blurKey}
              text="Every scene begins with a single sheet of warm paper."
              delay={90}
              animateBy="words"
              className="text-xl font-semibold tracking-tight text-foreground"
            />
          </div>
        </DemoFrame>

        <DemoFrame
          title="ShinyText & LiquidGlass"
          description="Single-source Framer Motion sheen and semantic color-mix frosted glass container."
          badge="ShinyText · LiquidGlass"
        >
          <div className="relative overflow-hidden rounded-xl border border-hairline p-5">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                background:
                  'radial-gradient(circle at 20% 20%, color-mix(in srgb, var(--primary) 30%, transparent), transparent 55%), radial-gradient(circle at 80% 80%, #E6510033, transparent 55%)',
              }}
            />
            <LiquidGlass
              blurAmount={14}
              opacity={0.55}
              className="relative rounded-xl border border-hairline-strong px-4 py-3.5"
            >
              <ShinyText
                text="DIRECTOR'S CUT · DOLBY ATMOS MASTER"
                speed={2.8}
                color="var(--muted-foreground)"
                shineColor="var(--foreground)"
                className="font-mono text-sm font-semibold tracking-wider"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                LiquidGlass mixes <code>var(--background)</code> dynamically across light &amp; dark
                themes.
              </p>
            </LiquidGlass>
          </div>
        </DemoFrame>
      </div>

      {/* GeneratingOverlay & DotGrid */}
      <div className="grid gap-4 lg:grid-cols-2">
        <DemoFrame
          title="GeneratingOverlay"
          description="Pure-CSS four-layer AI generation placeholder (infinite instances, zero WebGL limit)."
          badge="GeneratingOverlay"
          actions={
            <div className="flex items-center gap-1.5">
              {['#1a4a35', '#1565C0', '#E65100', '#7B1FA2'].map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setGenColor(hex)}
                  aria-label={`Set overlay tint ${hex}`}
                  className="size-4 rounded-full ring-1 ring-black/20"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          }
        >
          <div className="relative h-44 overflow-hidden rounded-xl border border-hairline">
            <GeneratingOverlay color={genColor} />
            <div className="relative z-20 flex h-full items-end p-4">
              <span className="rounded-lg border border-hairline bg-panel/90 px-2.5 py-1 font-mono text-xs text-foreground">
                Rendering keyframe · {genColor}
              </span>
            </div>
          </div>
        </DemoFrame>

        <DemoFrame
          title="DotGrid Canvas"
          description="Offscreen-tiled 2D canvas dot matrix with pointer proximity glow driven by frameLoop."
          badge="DotGrid"
        >
          <div className="relative h-44 overflow-hidden rounded-xl border border-hairline bg-ticket-face">
            <DotGrid zoom={1} proximity={120} />
            <div className="pointer-events-none relative z-10 flex h-full items-center justify-center">
              <span className="rounded-lg border border-hairline bg-panel/90 px-3 py-1.5 text-xs font-medium text-muted-foreground">
                Move cursor across canvas for proximity glow
              </span>
            </div>
          </div>
        </DemoFrame>
      </div>

      {/* On-Demand OGL WebGL Shader Theater */}
      <DemoFrame
        title="OGL WebGL Shader Theater"
        description="Lazy-mounted WebGL shaders (Aurora & PrismaticBurst) with viewport-gated frameLoop and clean context teardown."
        badge="Aurora · PrismaticBurst"
        actions={
          <div className="flex items-center gap-1">
            {(['off', 'aurora', 'prismatic'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setWebglMode(mode)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs capitalize transition-colors ${
                  webglMode === mode
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-hairline bg-panel text-muted-foreground hover:bg-hover'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        }
      >
        <div className="relative h-52 overflow-hidden rounded-xl border border-hairline bg-[#0a0a09]">
          {webglMode === 'aurora' && (
            <Aurora color1="#1a4a35" color2="#34b374" intensity={1.1} isActive />
          )}
          {webglMode === 'prismatic' && (
            <PrismaticBurst
              colors={['#1a4a35', '#34b374', '#E65100', '#1565C0']}
              intensity={1.6}
              speed={0.45}
            />
          )}
          {webglMode === 'off' && (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-xs text-white/70">
              <Sparkles className="size-5 text-tech-green" />
              <p>Select Aurora or PrismaticBurst above to mount a live OGL WebGL canvas.</p>
            </div>
          )}
        </div>
      </DemoFrame>

      {/* Dither-Kit Charts */}
      <DemoFrame
        title="Dither-Kit Canvas Charts"
        description="Bayer-dithered Canvas charts (Area, Line, Bar, Sparkline, Pie, Radar) wired to Laper's light/dark CSS RGB channel tokens."
        badge="laper-design/charts"
        actions={
          <Button
            variant="secondary"
            size="small"
            leftIcon={<Play className="size-3" />}
            onClick={() => setChartReplay((r) => r + 1)}
          >
            Replay Charts
          </Button>
        }
      >
        <div className="grid gap-5 lg:grid-cols-2">
          {/* AreaChart */}
          <div className="rounded-xl border border-hairline bg-ticket-face p-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground">AreaChart · Monthly Production</span>
              <div className="h-6 w-24">
                <Sparkline data={SPARK_SERIES} color="green" />
              </div>
            </div>
            <div className="h-56">
              <AreaChart
                replayToken={chartReplay}
                data={MONTHLY_SCENES}
                config={{
                  shots: { label: 'Shots', color: 'green' },
                  scenes: { label: 'Scenes', color: 'blue' },
                }}
              >
                <Grid horizontal />
                <XAxis dataKey="month" />
                <YAxis />
                <Area dataKey="shots" />
                <Area dataKey="scenes" />
                <ChartTooltip />
                <Legend />
              </AreaChart>
            </div>
          </div>

          {/* BarChart */}
          <div className="rounded-xl border border-hairline bg-ticket-face p-4">
            <div className="mb-2 text-xs font-semibold text-foreground">
              BarChart · Scenes vs. Shots
            </div>
            <div className="h-56">
              <BarChart
                replayToken={chartReplay}
                data={MONTHLY_SCENES}
                config={{
                  shots: { label: 'Shots', color: 'orange' },
                  scenes: { label: 'Scenes', color: 'green' },
                }}
              >
                <Grid horizontal />
                <XAxis dataKey="month" />
                <YAxis />
                <Bar dataKey="shots" />
                <Bar dataKey="scenes" />
                <ChartTooltip />
                <Legend />
              </BarChart>
            </div>
          </div>

          {/* LineChart */}
          <div className="rounded-xl border border-hairline bg-ticket-face p-4">
            <div className="mb-2 text-xs font-semibold text-foreground">
              LineChart · Velocity Trend
            </div>
            <div className="h-56">
              <LineChart
                replayToken={chartReplay}
                data={MONTHLY_SCENES}
                config={{
                  shots: { label: 'Shots Completed', color: 'purple' },
                }}
              >
                <Grid horizontal />
                <XAxis dataKey="month" />
                <YAxis />
                <Line dataKey="shots" />
                <ChartTooltip />
              </LineChart>
            </div>
          </div>

          {/* Polar: PieChart & RadarChart */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-hairline bg-ticket-face p-3">
              <div className="mb-1 text-xs font-semibold text-foreground">PieChart</div>
              <div className="h-52">
                <PieChart
                  replayToken={chartReplay}
                  data={BUDGET_SLICES}
                  dataKey="amount"
                  nameKey="dept"
                  innerRadius={0.45}
                  config={{
                    Camera: { label: 'Camera', color: 'green' },
                    Art: { label: 'Art', color: 'blue' },
                    Sound: { label: 'Sound', color: 'orange' },
                    Lighting: { label: 'Lighting', color: 'purple' },
                    VFX: { label: 'VFX', color: 'pink' },
                  }}
                >
                  <Pie />
                  <ChartTooltip />
                </PieChart>
              </div>
            </div>

            <div className="rounded-xl border border-hairline bg-ticket-face p-3">
              <div className="mb-1 text-xs font-semibold text-foreground">RadarChart</div>
              <div className="h-52">
                <RadarChart
                  replayToken={chartReplay}
                  data={PACING_RADAR}
                  nameKey="axis"
                  config={{
                    act1: { label: 'Act I', color: 'blue' },
                    act3: { label: 'Act III', color: 'green' },
                  }}
                >
                  <RadarFrame />
                  <Radar dataKey="act1" />
                  <Radar dataKey="act3" />
                  <ChartTooltip />
                </RadarChart>
              </div>
            </div>
          </div>
        </div>
      </DemoFrame>
    </div>
  );
}
