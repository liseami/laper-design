import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { Play, Sparkles } from 'lucide-react';
import { CARET_ATTR, NATIVE_CARET } from 'laper-design/caret';
import { DUR, EASE, EASE_CSS, SPRING, flyInVars } from 'laper-design/motion';
import { Button, SegmentedControl, Toggle } from 'laper-design/primitives';
import { TextMorph, ValuePill } from 'laper-design/signature';
import { cn, isWebKit } from 'laper-design/utils';
import { SectionHeader, Specimen } from '../components/Specimen';

const STAGGER_VARIANTS = [
  'cards',
  'reel',
  'list',
  'grid',
  'slide',
  'settle',
  'fade',
  'fly',
  'deal',
] as const;

type StaggerVariant = (typeof STAGGER_VARIANTS)[number];

const MORPH_PRESETS = [
  'Drafting Act I opening sequence…',
  'Analyzing subtext in Scene 14…',
  'Locking 35mm dolly camera blocking…',
  'Ready for director table read.',
] as const;

const CURVE_ENTRIES = Object.entries(EASE).filter(
  (entry): entry is [string, [number, number, number, number]] => Array.isArray(entry[1]),
);

const SPRING_ENTRIES = Object.entries(SPRING).map(([name, cfg]) => {
  const mass = 'mass' in cfg ? cfg.mass : 1;
  const zeta = cfg.damping / (2 * Math.sqrt(cfg.stiffness * mass));
  return { name, cfg, mass, zeta };
});

const PUCK_SIZE = 18;
const TRACK_PAD = 6;

const SPRING_CODE = `import { motion } from "framer-motion";
import { SPRING, EASE, DUR } from "laper-design/motion";

// Critically damped (ζ >= 1.00): brisk launch, zero bounce overshoot
<motion.div
  initial={{ x: 0 }}
  animate={{ x: travelPx }}
  transition={SPRING.snappy}
/>`;

const SHIMMER_CODE = `<div
  className="relative overflow-hidden rounded-xl border border-hairline bg-ticket-face px-5 py-4"
  style={{ "--shimmer-peak": "12%", "--shimmer-duration": "2.4s" }}
>
  <span className="laper-shimmer-band" />
  <span className="relative">Generating storyboard frames…</span>
</div>`;

const MORPH_CODE = `import { TextMorph } from "laper-design/signature";

<TextMorph
  text="Analyzing subtext in Scene 14…"
  duration={28}
  enableGlitch
/>`;

const CARET_CODE = `import { GlobalCaretLayer, CARET_ATTR, NATIVE_CARET } from "laper-design/caret";

// Mount once at app root
<GlobalCaretLayer />

// Opt any subtree back to the browser's native caret
<div {...{ [CARET_ATTR]: NATIVE_CARET }}>
  <input defaultValue="Native browser cursor" />
</div>`;

export function MotionSection({ caretEnabled }: { caretEnabled: boolean }) {
  const [raceKey, setRaceKey] = useState(0);
  const [trackWidth, setTrackWidth] = useState(320);
  const firstTrackRef = useRef<HTMLDivElement>(null);

  const [shimmerPeak, setShimmerPeak] = useState(14);
  const [shimmerDur, setShimmerDur] = useState(2.2);
  const [shimmerTint, setShimmerTint] = useState<'foreground' | 'primary' | 'tech-green'>(
    'primary',
  );

  const [morphText, setMorphText] = useState<string>(MORPH_PRESETS[0]);
  const [enableGlitch, setEnableGlitch] = useState(true);

  const [staggerKey, setStaggerKey] = useState(0);
  const [staggerVariant, setStaggerVariant] = useState<StaggerVariant>('cards');

  // Measure actual responsive spring race track width via ResizeObserver (never hardcoded!)
  useEffect(() => {
    const node = firstTrackRef.current;
    if (!node) return undefined;
    const measure = () => {
      const next = Math.max(0, node.clientWidth - PUCK_SIZE - TRACK_PAD * 2);
      setTrackWidth(next);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  const shimmerTintVar =
    shimmerTint === 'foreground'
      ? 'var(--foreground)'
      : shimmerTint === 'tech-green'
        ? 'var(--tech-green)'
        : 'var(--primary)';

  return (
    <div className="space-y-12">
      <SectionHeader
        eyebrow="04 · FOUNDATION"
        title="Motion Physics & Smooth Caret"
        description="Every spring is critically damped or overdamped (ζ ≥ 1) and every cubic-bezier keeps y ≤ 1. Controls launch briskly and settle with calm, paper-like precision — zero cartoon bounce."
        importPath="laper-design/motion · laper-design/caret"
        stats={[
          { value: 'ζ ≥ 1.00', label: 'zero-overshoot springs' },
          { value: `${SPRING_ENTRIES.length} + ${CURVE_ENTRIES.length}`, label: 'springs & easing curves' },
          { value: '9 modes', label: 'CSS stagger choreography' },
        ]}
      />

      {/* 01 · Responsive Full-Width SPRING Race Track */}
      <Specimen
        id="springs"
        index="01"
        title="Critically-Damped Spring Race Track"
        subtitle="Travel distance is measured dynamically against the container width via ResizeObserver. Click Replay to feel how each spring launches fast and brakes cleanly with zero rebound."
        importPath="SPRING"
        surface="panel"
        code={SPRING_CODE}
        controls={
          <Button
            variant="primary"
            size="small"
            leftIcon={<Play />}
            onClick={() => setRaceKey((k) => k + 1)}
          >
            Replay Race
          </Button>
        }
      >
        <div className="space-y-3">
          {SPRING_ENTRIES.map(({ name, cfg, mass, zeta }, idx) => (
            <button
              key={name}
              type="button"
              onClick={() => setRaceKey((k) => k + 1)}
              className="block w-full rounded-xl border border-hairline bg-ticket-face p-3.5 text-left transition-colors hover:border-hairline-strong"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                <code className="font-mono font-semibold text-foreground">SPRING.{name}</code>
                <span className="font-number text-muted-foreground">
                  k={cfg.stiffness} · c={cfg.damping} · m={mass} ·{' '}
                  <strong className="text-primary">ζ={zeta.toFixed(2)}</strong>
                </span>
              </div>
              <div
                ref={idx === 0 ? firstTrackRef : undefined}
                className="relative mt-2.5 flex h-8 items-center overflow-hidden rounded-lg border border-hairline bg-window"
                style={{ paddingInline: TRACK_PAD }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 top-1/2 h-px -translate-y-1/2 border-t border-dashed border-hairline-strong"
                />
                <motion.div
                  key={`${name}-${raceKey}`}
                  initial={{ x: 0 }}
                  animate={{ x: trackWidth }}
                  transition={cfg}
                  style={{ width: PUCK_SIZE, height: PUCK_SIZE }}
                  className="relative z-10 rounded-md bg-primary shadow-xs"
                />
              </div>
            </button>
          ))}
        </div>
      </Specimen>

      {/* 02 · Zero-Overshoot Cubic-Bezier Curves */}
      <Specimen
        id="easing"
        index="02"
        title="Zero-Overshoot EASE Curves"
        subtitle={`Mirrored identically between Framer Motion arrays and CSS @theme custom properties (--ease-*). Previewed at DUR.slow (${DUR.slow}s).`}
        importPath="EASE · EASE_CSS"
        surface="window"
        controls={
          <Button
            variant="secondary"
            size="small"
            leftIcon={<Play />}
            onClick={() => setRaceKey((k) => k + 1)}
          >
            Replay Curves
          </Button>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CURVE_ENTRIES.map(([name, pts]) => {
            const [x1, y1, x2, y2] = pts;
            const p1x = 6 + x1 * 48;
            const p1y = 54 - y1 * 48;
            const p2x = 6 + x2 * 48;
            const p2y = 54 - y2 * 48;
            const curveD = `M 6 54 C ${p1x} ${p1y}, ${p2x} ${p2y}, 54 6`;

            return (
              <div
                key={`${name}-${raceKey}`}
                className="rounded-xl border border-hairline bg-panel p-3.5 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <code className="font-mono text-[12px] font-semibold text-foreground">
                      EASE.{name}
                    </code>
                    <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                      {EASE_CSS[name as keyof typeof EASE_CSS].replace('cubic-bezier', '')}
                    </div>
                  </div>
                  <svg
                    viewBox="0 0 60 60"
                    className="size-12 shrink-0 rounded-lg border border-hairline bg-ticket-face"
                  >
                    <line
                      x1="6"
                      y1="54"
                      x2="54"
                      y2="6"
                      stroke="var(--border)"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                    />
                    <line
                      x1="6"
                      y1="54"
                      x2={p1x}
                      y2={p1y}
                      stroke="var(--muted-foreground)"
                      strokeOpacity="0.45"
                      strokeWidth="1"
                    />
                    <line
                      x1="54"
                      y1="6"
                      x2={p2x}
                      y2={p2y}
                      stroke="var(--muted-foreground)"
                      strokeOpacity="0.45"
                      strokeWidth="1"
                    />
                    <path d={curveD} stroke="var(--primary)" strokeWidth="2.2" fill="none" />
                    <circle cx={p1x} cy={p1y} r="2.2" fill="var(--tech-green)" />
                    <circle cx={p2x} cy={p2y} r="2.2" fill="var(--tech-green)" />
                  </svg>
                </div>
                <div className="relative mt-3 h-2 overflow-hidden rounded-full bg-window">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: DUR.slow, ease: pts }}
                    style={{ transformOrigin: 'left' }}
                    className="h-full w-full rounded-full bg-primary/85"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Specimen>

      {/* 03 · Unified Compositor Shimmer Studio */}
      <Specimen
        id="shimmer"
        index="03"
        title="Unified Compositor Shimmer Bench"
        subtitle="A single transform-only .laper-shimmer-band primitive drives every shimmer sweep across the library. Tune opacity peak, sweep duration, and tint live via CSS custom properties."
        importPath=".laper-shimmer-band"
        surface="panel"
        code={SHIMMER_CODE}
      >
        <div className="grid gap-6 md:grid-cols-[1fr_280px] md:items-center">
          <div className="space-y-4">
            <div
              className="relative overflow-hidden rounded-xl border border-hairline bg-ticket-face px-5 py-4"
              style={
                {
                  '--shimmer-tint': shimmerTintVar,
                  '--shimmer-peak': `${shimmerPeak}%`,
                  '--shimmer-duration': `${shimmerDur}s`,
                } as CSSProperties
              }
            >
              <span className="laper-shimmer-band" />
              <div className="relative flex items-center gap-2 text-[14px] font-semibold text-foreground">
                <Sparkles size={15} className="text-primary" />
                <span>Generating storyboard frames · Scene 14</span>
              </div>
              <p className="relative mt-1 text-[12.5px] text-muted-foreground">
                Host clips the band via overflow-hidden; zero duplicated border-radius or main-thread
                repaints.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="relative overflow-hidden rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-[12px] font-semibold text-primary"
                style={
                  {
                    '--shimmer-tint': shimmerTintVar,
                    '--shimmer-peak': `${Math.min(36, shimmerPeak + 8)}%`,
                    '--shimmer-duration': `${shimmerDur}s`,
                  } as CSSProperties
                }
              >
                <span className="laper-shimmer-band" />
                <span className="relative">Tinted Status Pill</span>
              </div>

              <div
                className="relative h-8 w-44 overflow-hidden rounded-lg border border-hairline bg-muted"
                style={
                  {
                    '--shimmer-tint': shimmerTintVar,
                    '--shimmer-peak': `${shimmerPeak}%`,
                    '--shimmer-duration': `${shimmerDur}s`,
                  } as CSSProperties
                }
              >
                <span className="laper-shimmer-band" />
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-hairline bg-ticket-face p-4 text-[12px]">
            <div className="space-y-1.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                --shimmer-tint
              </div>
              <SegmentedControl
                fullWidth
                items={[
                  { value: 'primary', label: 'Primary' },
                  { value: 'tech-green', label: 'Tech' },
                  { value: 'foreground', label: 'Ink' },
                ]}
                value={shimmerTint}
                onChange={(v) => setShimmerTint(v as 'foreground' | 'primary' | 'tech-green')}
              />
            </div>

            <label className="block">
              <div className="flex justify-between text-muted-foreground">
                <code className="font-mono text-[11px]">--shimmer-peak</code>
                <span className="font-number font-semibold text-foreground">{shimmerPeak}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={30}
                value={shimmerPeak}
                onChange={(e) => setShimmerPeak(Number(e.target.value))}
                className="mt-1.5 w-full accent-primary"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-muted-foreground">
                <code className="font-mono text-[11px]">--shimmer-duration</code>
                <span className="font-number font-semibold text-foreground">{shimmerDur}s</span>
              </div>
              <input
                type="range"
                min={1}
                max={4.4}
                step={0.2}
                value={shimmerDur}
                onChange={(e) => setShimmerDur(Number(e.target.value))}
                className="mt-1.5 w-full accent-primary"
              />
            </label>
          </div>
        </div>
      </Specimen>

      {/* 04 · TextMorph Live Word Morph Demo */}
      <Specimen
        id="text-morph"
        index="04"
        title="TextMorph · Per-Character Diff Morph"
        subtitle="Computes the minimal changed character span between strings and settles only the diff with critically-damped springs and optional chromatic glitch."
        importPath="laper-design/signature · TextMorph"
        surface="dot-grid"
        code={MORPH_CODE}
        controls={
          <label className="inline-flex items-center gap-2 text-[12px] text-muted-foreground">
            <span>RGB Glitch</span>
            <Toggle
              size="sm"
              checked={enableGlitch}
              onChange={setEnableGlitch}
              aria-label="Toggle TextMorph RGB Glitch"
            />
          </label>
        }
      >
        <div className="space-y-5">
          <div className="flex min-h-[88px] items-center rounded-xl border border-hairline bg-panel px-6 py-5 shadow-card">
            <TextMorph
              text={morphText}
              duration={26}
              enableGlitch={enableGlitch}
              className="text-[20px] font-semibold tracking-tight text-foreground md:text-[24px]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {MORPH_PRESETS.map((preset, idx) => (
              <button
                key={preset}
                type="button"
                onClick={() => setMorphText(preset)}
                className={cn(
                  'rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-colors',
                  morphText === preset
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-hairline bg-panel text-muted-foreground hover:bg-hover hover:text-foreground',
                )}
              >
                Beat 0{idx + 1}
              </button>
            ))}
            <input
              type="text"
              value={morphText}
              onChange={(e) => setMorphText(e.target.value)}
              aria-label="Custom TextMorph phrase"
              className="glow-input min-w-[200px] flex-1 rounded-lg border border-border bg-input px-3 py-1.5 text-[12.5px] text-foreground"
            />
          </div>
        </div>
      </Specimen>

      {/* 05 · CSS Stagger Choreography Theater */}
      <Specimen
        id="stagger"
        index="05"
        title="CSS Stagger Choreography Theater"
        subtitle="Nine pure-CSS compositor-thread stagger modes driven solely by inline --stagger-i indices. Final keyframes always reset transform/filter to none to prevent permanent GPU layer leaks."
        importPath=".stagger-item · flyInVars()"
        surface="window"
        controls={
          <Button
            variant="primary"
            size="small"
            leftIcon={<Play />}
            onClick={() => setStaggerKey((k) => k + 1)}
          >
            Deal Slate
          </Button>
        }
      >
        <div className="mb-5 flex flex-wrap gap-1.5">
          {STAGGER_VARIANTS.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => {
                setStaggerVariant(v);
                setStaggerKey((k) => k + 1);
              }}
              className={cn(
                'rounded-lg border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors',
                staggerVariant === v
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-hairline bg-panel text-muted-foreground hover:bg-hover hover:text-foreground',
              )}
            >
              --{v}
            </button>
          ))}
        </div>

        <div
          key={`${staggerVariant}-${staggerKey}`}
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6"
          style={{ perspective: '900px' }}
        >
          {Array.from({ length: 6 }).map((_, idx) => {
            const extraStyle: CSSProperties =
              staggerVariant === 'fly'
                ? (flyInVars(idx) as CSSProperties)
                : staggerVariant === 'deal'
                  ? ({
                      '--stagger-i': idx,
                      '--deal-x': `${(2 - idx) * 60}px`,
                      '--deal-y': '80px',
                      '--deal-rot': `${(idx - 2.5) * 4}deg`,
                    } as CSSProperties)
                  : ({ '--stagger-i': idx } as CSSProperties);

            return (
              <div
                key={idx}
                style={extraStyle}
                className={`stagger-item stagger-item--${staggerVariant} rounded-xl border border-hairline bg-panel p-3.5 shadow-card`}
              >
                <div className="font-mono text-[10px] font-semibold text-primary">
                  SCENE 0{idx + 1}
                </div>
                <div className="mt-1.5 text-[13px] font-semibold text-foreground">
                  Take #{idx + 1}
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                  INT. STAGE {String.fromCharCode(65 + idx)}
                </div>
              </div>
            );
          })}
        </div>
      </Specimen>

      {/* 06 · Global Smooth Caret vs Native Opt-Out Bench */}
      <Specimen
        id="caret"
        index="06"
        title="Global Smooth Caret vs. Native Opt-Out"
        subtitle="Zed-inspired 4-corner critically-damped spring caret mounted once at the root. Click, arrow-jump, and type across lines in the left column, then compare with the native opt-out column on the right."
        importPath="laper-design/caret"
        surface="panel"
        code={CARET_CODE}
        controls={
          <ValuePill tone={caretEnabled ? 'success' : 'neutral'}>
            {caretEnabled ? 'GlobalCaretLayer On' : 'GlobalCaretLayer Off'}
          </ValuePill>
        }
      >
        {isWebKit && (
          <div className="mb-4 rounded-xl border border-warning/40 bg-warning/10 px-4 py-2.5 text-[12px] text-foreground">
            Safari/WebKit detected: <code>GlobalCaretLayer</code> yields to CoreAnimation&apos;s
            hardware caret to preserve 120fps scrolling. Open in Chromium or Firefox to feel the
            4-corner spring trail.
          </div>
        )}

        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-hairline bg-ticket-face p-4">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-semibold text-foreground">Animated Spring Caret</span>
              <code className="font-mono text-[11px] text-primary">caret-primary</code>
            </div>
            <input
              type="text"
              defaultValue="Use Home / End / Option+Arrow to jump the caret smoothly."
              className="glow-input w-full rounded-lg border border-border bg-input px-3 py-2.5 text-[13.5px] text-foreground caret-primary"
            />
            <textarea
              rows={3}
              defaultValue={
                'EXT. ROOFTOP — GOLDEN HOUR\nMove across lines with Up/Down arrows and watch all four corners chase with zero overshoot.'
              }
              className="glow-input w-full rounded-lg border border-border bg-input px-3 py-2.5 font-screenplay text-[13px] leading-relaxed text-foreground caret-primary"
            />
          </div>

          <div
            className="space-y-3 rounded-xl border border-hairline bg-ticket-face p-4"
            {...{ [CARET_ATTR]: NATIVE_CARET }}
          >
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-semibold text-foreground">Native Opt-Out Subtree</span>
              <code className="font-mono text-[11px] text-muted-foreground">
                data-caret=&quot;native&quot;
              </code>
            </div>
            <input
              type="text"
              defaultValue="This subtree opts out and renders the browser's native caret."
              className="glow-input w-full rounded-lg border border-border bg-input px-3 py-2.5 text-[13.5px] text-foreground"
            />
            <div
              contentEditable
              suppressContentEditableWarning
              className="glow-input min-h-[84px] rounded-lg border border-border bg-input px-3 py-2.5 text-[13px] leading-relaxed text-foreground"
            >
              Native contentEditable region — placing <code>data-caret=&quot;native&quot;</code> on
              any ancestor restores the browser cursor immediately.
            </div>
          </div>
        </div>
      </Specimen>
    </div>
  );
}
