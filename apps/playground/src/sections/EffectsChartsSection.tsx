import { useMemo, useState } from 'react';
import { Play, RotateCcw, Sparkles } from 'lucide-react';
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
  type DitherVariant,
} from 'laper-design/charts';
import {
  Aurora,
  BlurText,
  DotGrid,
  GeneratingOverlay,
  HeroDotBackground,
  LiquidGlass,
  PrismaticBurst,
  ShinyText,
  Waves,
} from 'laper-design/effects';
import { Button, SegmentedControl } from 'laper-design/primitives';
import {
  DEFAULT_THEME_ACCENT_HEX,
  deriveThemeAccent,
  normalizeHexColor,
} from 'laper-design/tokens';
import { SectionHeader, Specimen } from '../components/Specimen';

/* ═══════════════════════════════════════════════════════════════════════════
 * Production Telemetry & Visual Showcase Data
 * ═══════════════════════════════════════════════════════════════════════════ */

const MONTHLY_OUTPUT = [
  { month: 'Jul', scenes: 22, shots: 78, revisions: 34 },
  { month: 'Aug', scenes: 29, shots: 104, revisions: 46 },
  { month: 'Sep', scenes: 26, shots: 92, revisions: 41 },
  { month: 'Oct', scenes: 41, shots: 148, revisions: 62 },
  { month: 'Nov', scenes: 38, shots: 136, revisions: 58 },
  { month: 'Dec', scenes: 54, shots: 192, revisions: 79 },
];

const REEL_COVERAGE = [
  { reel: 'R-01', dialogue: 18, action: 42 },
  { reel: 'R-02', dialogue: 24, action: 56 },
  { reel: 'R-03', dialogue: 31, action: 48 },
  { reel: 'R-04', dialogue: 22, action: 68 },
  { reel: 'R-05', dialogue: 27, action: 74 },
  { reel: 'R-06', dialogue: 19, action: 62 },
];

const BUDGET_ALLOCATION = [
  { dept: 'Camera', amount: 34 },
  { dept: 'Art', amount: 24 },
  { dept: 'Sound', amount: 18 },
  { dept: 'Lighting', amount: 15 },
  { dept: 'VFX', amount: 9 },
];

const PACING_RADAR = [
  { axis: 'Tension', act1: 58, act3: 94 },
  { axis: 'Dialogue', act1: 84, act3: 62 },
  { axis: 'Visuals', act1: 72, act3: 96 },
  { axis: 'Sound', act1: 66, act3: 89 },
  { axis: 'Tempo', act1: 54, act3: 91 },
];

const SPARK_SERIES = [14, 19, 17, 25, 31, 28, 39, 44, 42, 53, 61, 68];

const GEN_COLOR_PRESETS = [
  { id: 'cobalt', label: 'Cobalt', hex: '#1565C0' },
  { id: 'amber', label: 'Amber', hex: '#E65100' },
  { id: 'plum', label: 'Plum', hex: '#7B1FA2' },
] as const;

const ASPECT_CLASSES = {
  '16:9': 'aspect-video',
  '4:3': 'aspect-[4/3]',
  '1:1': 'aspect-square max-h-56 mx-auto',
} as const;

type ShaderMode = 'aurora' | 'prismatic' | 'waves' | 'off';

function detectWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

const SHADER_CODE = `import { Aurora, PrismaticBurst, Waves } from 'laper-design/effects';

<div className="relative h-72 overflow-hidden rounded-xl bg-[#090b0a]">
  <Aurora color1="#1a4a35" color2="#34b374" intensity={1.15} isActive />
  <div className="relative z-10 flex h-full flex-col justify-end p-6">
    <h3 className="text-2xl font-light text-white">Atmosphere that breathes with the frame.</h3>
  </div>
</div>`;

const CSS_CANVAS_CODE = `import { GeneratingOverlay, BlurText, ShinyText, LiquidGlass, DotGrid, HeroDotBackground } from 'laper-design/effects';

<GeneratingOverlay color="#1a4a35" />
<BlurText text="Every scene begins with a single sheet of warm paper." animateBy="words" />
<LiquidGlass blurAmount={14} opacity={0.55}>
  <ShinyText text="DIRECTOR'S CUT · DOLBY ATMOS MASTER" />
</LiquidGlass>
<DotGrid zoom={1} proximity={140} />
<HeroDotBackground />`;

const CARTESIAN_CODE = `import { AreaChart, Area, Grid, XAxis, YAxis, ChartTooltip, Legend, Sparkline } from 'laper-design/charts';

<AreaChart
  replayToken={replay}
  data={MONTHLY_OUTPUT}
  config={{
    shots: { label: 'Shots', color: 'green' },
    scenes: { label: 'Scenes', color: 'blue' },
  }}
>
  <Grid horizontal />
  <XAxis dataKey="month" />
  <YAxis />
  <Area dataKey="shots" variant="gradient" />
  <Area dataKey="scenes" variant="gradient" />
  <ChartTooltip />
  <Legend />
</AreaChart>`;

const POLAR_CODE = `import { PieChart, Pie, RadarChart, Radar, RadarFrame, ChartTooltip, Legend } from 'laper-design/charts';

<PieChart data={BUDGET_ALLOCATION} dataKey="amount" nameKey="dept" innerRadius={0.45} config={pieConfig}>
  <Pie variant="gradient" />
  <ChartTooltip />
  <Legend />
</PieChart>

<RadarChart data={PACING_RADAR} nameKey="axis" config={radarConfig}>
  <RadarFrame />
  <Radar dataKey="act1" variant="gradient" />
  <Radar dataKey="act3" variant="gradient" />
  <ChartTooltip />
</RadarChart>`;

/* ═══════════════════════════════════════════════════════════════════════════
 * Section
 * ═══════════════════════════════════════════════════════════════════════════ */

export interface EffectsChartsSectionProps {
  accentHex?: string;
}

export function EffectsChartsSection({
  accentHex = DEFAULT_THEME_ACCENT_HEX,
}: EffectsChartsSectionProps) {
  const normalizedAccent = normalizeHexColor(accentHex) ?? DEFAULT_THEME_ACCENT_HEX;
  const accentPalette = useMemo(() => deriveThemeAccent(normalizedAccent), [normalizedAccent]);
  const wavesLineColor = `rgba(${accentPalette.dark.rgbTriplet.replace(/\s+/g, ', ')}, 0.45)`;

  // 01 Shader Theater — defaults to live 'aurora'
  const [shaderMode, setShaderMode] = useState<ShaderMode>('aurora');
  const webglAvailable = useMemo(() => detectWebGL(), []);

  // 02 CSS & Canvas Effects
  const [genColorId, setGenColorId] = useState<'primary' | 'cobalt' | 'amber' | 'plum'>('primary');
  const genColors = useMemo(
    () => [
      { id: 'primary' as const, label: 'Theme Primary', hex: accentPalette.light.primary },
      ...GEN_COLOR_PRESETS,
    ],
    [accentPalette.light.primary],
  );
  const genColor =
    genColors.find((c) => c.id === genColorId)?.hex ?? accentPalette.light.primary;
  const [genAspect, setGenAspect] = useState<keyof typeof ASPECT_CLASSES>('16:9');
  const [blurKey, setBlurKey] = useState(0);
  const [dotProximity, setDotProximity] = useState(140);

  // 03 & 04 Dither-Kit Charts
  const [ditherVariant, setDitherVariant] = useState<DitherVariant>('gradient');
  const [chartReplay, setChartReplay] = useState(0);

  const webglModeBlocked = (shaderMode === 'aurora' || shaderMode === 'prismatic') && !webglAvailable;

  return (
    <div className="space-y-12">
      <SectionHeader
        eyebrow="08 · EFFECTS & DATA"
        title="Effects & Dither Charts"
        description="Viewport-gated OGL WebGL shaders, pure-CSS AI generation overlays, proximity dot canvases, and Bayer-dithered Canvas charts wired to Laper's light/dark RGB tokens."
        importPath="laper-design/effects · laper-design/charts"
        stats={[
          { label: 'Live Shaders', value: '3 Modes' },
          { label: 'Chart Types', value: '6' },
          { label: 'Dither Styles', value: '4' },
        ]}
      />

      {/* ━━━ 01 · WebGL & Canvas Shader Theater (Defaults to LIVE Aurora) ━━━ */}
      <Specimen
        id="effects-shader-theater"
        index="01"
        title="WebGL Shader Theater"
        subtitle="Lazy-mounted OGL shaders (Aurora, PrismaticBurst) and 2D Perlin Waves with viewport-gated rendering and clean GPU context teardown."
        importPath="laper-design/effects"
        surface="dark-theater"
        code={SHADER_CODE}
        controls={
          <SegmentedControl
            value={shaderMode}
            onChange={(v) => setShaderMode(v as ShaderMode)}
            items={[
              { value: 'aurora', label: 'aurora' },
              { value: 'prismatic', label: 'prismatic' },
              { value: 'waves', label: 'waves' },
              { value: 'off', label: 'off' },
            ]}
          />
        }
      >
        <div className="relative h-72 overflow-hidden rounded-xl border border-white/10 bg-[#090b0a]">
          {shaderMode === 'aurora' && webglAvailable && (
            <Aurora
              color1={accentPalette.light.primary}
              color2={accentPalette.dark.primary}
              intensity={1.15}
              isActive
            />
          )}
          {shaderMode === 'prismatic' && webglAvailable && (
            <PrismaticBurst
              colors={[accentPalette.light.primary, accentPalette.dark.primary, '#E65100', '#1565C0']}
              intensity={1.55}
              speed={0.45}
            />
          )}
          {shaderMode === 'waves' && (
            <Waves
              lineColor={wavesLineColor}
              backgroundColor="#090b0a"
              waveAmpX={28}
              waveAmpY={14}
              xGap={12}
              yGap={28}
            />
          )}

          {webglModeBlocked && (
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at 25% 30%, color-mix(in srgb, var(--tech-green) 34%, transparent), transparent 60%), radial-gradient(ellipse at 78% 72%, color-mix(in srgb, var(--primary) 45%, transparent), transparent 55%)',
              }}
            />
          )}

          {shaderMode === 'off' ? (
            <div className="relative z-10 flex h-full flex-col items-center justify-center gap-2.5 p-6 text-center text-white/75">
              <Sparkles className="size-5 text-tech-green" />
              <div className="text-sm font-medium text-white">Shader Canvas Unmounted</div>
              <p className="max-w-sm text-xs text-white/60">
                GPU context cleanly released. Pick Aurora, Prismatic, or Waves above to mount a live theater backdrop.
              </p>
            </div>
          ) : (
            <div className="pointer-events-none relative z-10 flex h-full flex-col justify-between p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-white/85 backdrop-blur-md">
                  <Sparkles className="size-3 text-tech-green" />
                  Laper Cinema Engine · {shaderMode}
                </span>
                <span className="rounded-full border border-white/10 bg-black/35 px-2.5 py-1 font-mono text-[10px] text-white/65 backdrop-blur-md">
                  {shaderMode === 'waves'
                    ? 'Canvas 2D Perlin'
                    : webglAvailable
                      ? 'OGL WebGL2'
                      : 'CSS Graceful Fallback'}
                </span>
              </div>

              <div className="max-w-lg space-y-1.5">
                <h3 className="text-2xl font-light tracking-tight text-white sm:text-3xl">
                  Atmosphere that breathes with the frame.
                </h3>
                <p className="text-xs leading-relaxed text-white/70">
                  Move across Waves or switch between Aurora &amp; PrismaticBurst to inspect how ambient shaders frame hero display type without overpowering contrast.
                </p>
              </div>
            </div>
          )}
        </div>
      </Specimen>

      {/* ━━━ 02 · CSS & Canvas Effects Gallery ━━━ */}
      <Specimen
        id="effects-css-canvas"
        index="02"
        title="CSS & Canvas Effects"
        subtitle="Infinite-instance pure-CSS GeneratingOverlay, BlurText word reveals, ShinyText + LiquidGlass, interactive DotGrid proximity canvas, and HeroDotBackground."
        importPath="laper-design/effects"
        surface="panel"
        code={CSS_CANVAS_CODE}
      >
        <div className="grid gap-6 lg:grid-cols-2">
          {/* 1. GeneratingOverlay with 4-color + aspect-ratio switcher */}
          <div className="space-y-3 rounded-xl border border-hairline bg-background p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground">GeneratingOverlay</span>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5">
                  {genColors.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setGenColorId(c.id)}
                      title={c.label}
                      aria-label={`Set overlay color ${c.label}`}
                      className={`size-4 rounded-full transition-transform hover:scale-110 ${
                        genColorId === c.id
                          ? 'scale-110 ring-2 ring-foreground ring-offset-1 ring-offset-background'
                          : 'ring-1 ring-black/20'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  {(['16:9', '4:3', '1:1'] as const).map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setGenAspect(ratio)}
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] transition-colors ${
                        genAspect === ratio
                          ? 'bg-primary text-primary-foreground'
                          : 'border border-hairline bg-panel text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex min-h-[212px] items-center justify-center rounded-xl border border-hairline bg-window p-3">
              <div
                className={`relative w-full overflow-hidden rounded-xl border border-hairline transition-all duration-300 ${ASPECT_CLASSES[genAspect]}`}
              >
                <GeneratingOverlay color={genColor} />
                <div className="relative z-20 flex h-full items-end justify-between p-3">
                  <span className="rounded-lg border border-hairline bg-panel/90 px-2.5 py-1 font-mono text-[11px] text-foreground backdrop-blur-sm">
                    Rendering keyframe · {genAspect} · {genColor}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. BlurText + ShinyText & LiquidGlass */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-hairline bg-background p-4">
            {/* BlurText */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">BlurText</span>
                <Button
                  variant="secondary"
                  size="small"
                  leftIcon={<Play className="size-3" />}
                  onClick={() => setBlurKey((k) => k + 1)}
                >
                  Replay
                </Button>
              </div>
              <div className="flex min-h-[76px] items-center rounded-xl border border-hairline bg-panel px-4 py-3">
                <BlurText
                  key={blurKey}
                  text="Every scene begins with a single sheet of warm paper."
                  delay={85}
                  animateBy="words"
                  className="text-lg font-semibold tracking-tight text-foreground"
                />
              </div>
            </div>

            {/* LiquidGlass + ShinyText */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-foreground">ShinyText &amp; LiquidGlass</span>
              <div className="relative overflow-hidden rounded-xl border border-hairline p-4">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 18% 25%, color-mix(in srgb, var(--primary) 38%, transparent), transparent 55%), radial-gradient(circle at 82% 75%, rgba(230,81,0,0.32), transparent 55%), radial-gradient(color-mix(in srgb, var(--foreground) 18%, transparent) 1px, transparent 1px)',
                    backgroundSize: '100% 100%, 100% 100%, 10px 10px',
                  }}
                />
                <LiquidGlass
                  blurAmount={14}
                  opacity={0.58}
                  className="relative rounded-xl border border-hairline-strong px-4 py-3.5"
                >
                  <ShinyText
                    text="DIRECTOR'S CUT · DOLBY ATMOS MASTER"
                    speed={2.8}
                    color="var(--muted-foreground)"
                    shineColor="var(--foreground)"
                    className="font-mono text-xs font-semibold tracking-wider"
                  />
                  <p className="mt-1 text-xs text-muted-foreground">
                    LiquidGlass mixes <code className="font-mono text-foreground">var(--background)</code> adaptively across light &amp; dark themes.
                  </p>
                </LiquidGlass>
              </div>
            </div>
          </div>

          {/* 3. DotGrid Interactive Proximity Canvas */}
          <div className="space-y-3 rounded-xl border border-hairline bg-background p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground">DotGrid Proximity Canvas</span>
              <label className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                <span>proximity: {dotProximity}px</span>
                <input
                  type="range"
                  min={60}
                  max={240}
                  step={10}
                  value={dotProximity}
                  onChange={(e) => setDotProximity(Number(e.target.value))}
                  aria-label="DotGrid proximity radius"
                  className="h-1.5 w-24 accent-primary"
                />
              </label>
            </div>
            <div className="relative h-48 overflow-hidden rounded-xl border border-hairline bg-panel">
              <DotGrid zoom={1} proximity={dotProximity} />
              <div className="pointer-events-none relative z-10 flex h-full items-center justify-center">
                <span className="rounded-lg border border-hairline bg-panel/90 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-sm">
                  Sweep pointer across canvas ({dotProximity}px glow radius)
                </span>
              </div>
            </div>
          </div>

          {/* 4. HeroDotBackground */}
          <div className="space-y-3 rounded-xl border border-hairline bg-background p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground">HeroDotBackground</span>
              <span className="font-mono text-[11px] text-muted-foreground">Pure CSS · 0 rAF</span>
            </div>
            <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-xl border border-hairline bg-background p-6 text-center">
              <HeroDotBackground />
              <div className="relative z-10 space-y-1.5">
                <div className="font-mono text-[10px] uppercase tracking-widest text-primary">
                  Ambient Editorial Canvas
                </div>
                <div className="text-lg font-medium tracking-tight text-foreground">
                  Zero-JavaScript primary mist &amp; 7px dot grain
                </div>
                <p className="text-xs text-muted-foreground">
                  Edge-feathered linearly into <code className="font-mono text-foreground">--background</code>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Specimen>

      {/* ━━━ 03 · Dither-Kit Cartesian Charts ━━━ */}
      <Specimen
        id="charts-cartesian"
        index="03"
        title="Dither-Kit Cartesian Suite"
        subtitle="Bayer-ordered dithered Canvas charts (AreaChart, BarChart, LineChart, Sparkline) wired to Laper's light/dark RGB tokens with interactive hover tooltips."
        importPath="laper-design/charts"
        surface="panel"
        code={CARTESIAN_CODE}
        controls={
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              value={ditherVariant}
              onChange={(v) => setDitherVariant(v as DitherVariant)}
              items={[
                { value: 'gradient', label: 'gradient' },
                { value: 'dotted', label: 'dotted' },
                { value: 'hatched', label: 'hatched' },
                { value: 'solid', label: 'solid' },
              ]}
            />
            <Button
              variant="secondary"
              size="small"
              leftIcon={<RotateCcw className="size-3" />}
              onClick={() => setChartReplay((r) => r + 1)}
            >
              Replay
            </Button>
          </div>
        }
      >
        <div className="space-y-6">
          {/* Row 1: AreaChart + BarChart */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-hairline bg-background p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-foreground">AreaChart · Monthly Production</div>
                  <div className="text-xs text-muted-foreground">Storyboards &amp; locked shots across Q3–Q4</div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-7 w-24">
                    <Sparkline data={SPARK_SERIES} color="green" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-primary">+38%</span>
                </div>
              </div>
              <div className="h-64">
                <AreaChart
                  replayToken={chartReplay}
                  data={MONTHLY_OUTPUT}
                  config={{
                    shots: { label: 'Locked Shots', color: 'green' },
                    scenes: { label: 'Scenes Written', color: 'blue' },
                  }}
                >
                  <Grid horizontal />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Area dataKey="shots" variant={ditherVariant} />
                  <Area dataKey="scenes" variant={ditherVariant} />
                  <ChartTooltip />
                  <Legend />
                </AreaChart>
              </div>
            </div>

            <div className="rounded-xl border border-hairline bg-background p-5">
              <div className="mb-3">
                <div className="text-sm font-semibold text-foreground">BarChart · Reel Coverage Breakdown</div>
                <div className="text-xs text-muted-foreground">Dialogue vs. camera action setups per reel</div>
              </div>
              <div className="h-64">
                <BarChart
                  replayToken={chartReplay}
                  data={REEL_COVERAGE}
                  config={{
                    action: { label: 'Action Setups', color: 'orange' },
                    dialogue: { label: 'Dialogue Beats', color: 'green' },
                  }}
                >
                  <Grid horizontal />
                  <XAxis dataKey="reel" />
                  <YAxis />
                  <Bar dataKey="action" variant={ditherVariant} />
                  <Bar dataKey="dialogue" variant={ditherVariant} />
                  <ChartTooltip />
                  <Legend />
                </BarChart>
              </div>
            </div>
          </div>

          {/* Row 2: Full-Width LineChart */}
          <div className="rounded-xl border border-hairline bg-background p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-semibold text-foreground">LineChart · Screenplay &amp; Co-Pilot Velocity</div>
                <div className="text-xs text-muted-foreground">
                  Locked shots alongside AI-assisted revision passes · active fill: <code className="font-mono text-foreground">{ditherVariant}</code>
                </div>
              </div>
            </div>
            <div className="h-64">
              <LineChart
                replayToken={chartReplay}
                data={MONTHLY_OUTPUT}
                config={{
                  shots: { label: 'Shots Approved', color: 'purple' },
                  revisions: { label: 'Co-Pilot Passes', color: 'green' },
                }}
              >
                <Grid horizontal />
                <XAxis dataKey="month" />
                <YAxis />
                <Line dataKey="shots" variant={ditherVariant} />
                <Line dataKey="revisions" variant={ditherVariant} strokeVariant="dashed" />
                <ChartTooltip />
                <Legend />
              </LineChart>
            </div>
          </div>
        </div>
      </Specimen>

      {/* ━━━ 04 · Dither-Kit Polar Suite (PieChart & RadarChart) ━━━ */}
      <Specimen
        id="charts-polar"
        index="04"
        title="Dither-Kit Polar Suite"
        subtitle="Donut PieChart and multi-axis RadarChart sharing the exact same Bayer dither variant and adaptive theme palette."
        importPath="laper-design/charts"
        surface="panel"
        code={POLAR_CODE}
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-hairline bg-background p-5">
            <div className="mb-3">
              <div className="text-sm font-semibold text-foreground">PieChart · Department Budget Share</div>
              <div className="text-xs text-muted-foreground">Below-the-line allocation across 5 principal units</div>
            </div>
            <div className="h-64">
              <PieChart
                replayToken={chartReplay}
                data={BUDGET_ALLOCATION}
                dataKey="amount"
                nameKey="dept"
                innerRadius={0.46}
                config={{
                  Camera: { label: 'Camera', color: 'green' },
                  Art: { label: 'Art Dept', color: 'blue' },
                  Sound: { label: 'Sound', color: 'orange' },
                  Lighting: { label: 'Lighting', color: 'purple' },
                  VFX: { label: 'VFX', color: 'pink' },
                }}
              >
                <Pie variant={ditherVariant} />
                <ChartTooltip />
                <Legend />
              </PieChart>
            </div>
          </div>

          <div className="rounded-xl border border-hairline bg-background p-5">
            <div className="mb-3">
              <div className="text-sm font-semibold text-foreground">RadarChart · Act I vs. Act III Pacing</div>
              <div className="text-xs text-muted-foreground">Five-axis dramatic intensity telemetry for Midnight Harbor</div>
            </div>
            <div className="h-64">
              <RadarChart
                replayToken={chartReplay}
                data={PACING_RADAR}
                nameKey="axis"
                config={{
                  act1: { label: 'Act I — Setup', color: 'blue' },
                  act3: { label: 'Act III — Climax', color: 'green' },
                }}
              >
                <RadarFrame />
                <Radar dataKey="act1" variant={ditherVariant} />
                <Radar dataKey="act3" variant={ditherVariant} />
                <ChartTooltip />
                <Legend />
              </RadarChart>
            </div>
          </div>
        </div>
      </Specimen>
    </div>
  );
}
