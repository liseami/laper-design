import { useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { Play, Sparkles } from 'lucide-react';
import { CARET_ATTR, NATIVE_CARET } from 'laper-design/caret';
import { DUR, EASE, EASE_CSS, SPRING, flyInVars } from 'laper-design/motion';
import { cn, isWebKit } from 'laper-design/utils';
import { DemoFrame } from '../components/DemoFrame';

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

const CURVE_ENTRIES = Object.entries(EASE).filter((entry): entry is [string, [number, number, number, number]] =>
  Array.isArray(entry[1]),
);

const SPRING_ENTRIES = Object.entries(SPRING).map(([name, cfg]) => {
  const mass = 'mass' in cfg ? cfg.mass : 1;
  const zeta = cfg.damping / (2 * Math.sqrt(cfg.stiffness * mass));
  return { name, cfg, mass, zeta };
});

export function MotionSection({ caretEnabled }: { caretEnabled: boolean }) {
  const [raceKey, setRaceKey] = useState(0);
  const [staggerKey, setStaggerKey] = useState(0);
  const [staggerVariant, setStaggerVariant] = useState<StaggerVariant>('cards');
  const [shimmerPeak, setShimmerPeak] = useState(12);
  const [shimmerDur, setShimmerDur] = useState(2.4);

  return (
    <div className="space-y-6">
      {/* Critically-damped Springs & Easing Curves */}
      <DemoFrame
        title="Zero-Overshoot Motion Physics"
        description="Every spring satisfies ζ = damping / (2·√(stiffness·mass)) ≥ 1 and every cubic-bezier keeps y ≤ 1."
        badge="laper-design/motion"
        actions={
          <button
            type="button"
            onClick={() => setRaceKey((k) => k + 1)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Play className="size-3" />
            Replay Motion
          </button>
        }
      >
        <div className="grid gap-5 lg:grid-cols-2">
          {/* Springs */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              SPRING Presets (ζ ≥ 1.00)
            </div>
            {SPRING_ENTRIES.map(({ name, cfg, mass, zeta }) => (
              <div
                key={`${name}-${raceKey}`}
                className="rounded-lg border border-hairline bg-ticket-face p-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <code className="font-mono font-semibold text-foreground">SPRING.{name}</code>
                  <span className="font-number text-muted-foreground">
                    k={cfg.stiffness} · c={cfg.damping} · m={mass} ·{' '}
                    <strong className="text-primary">ζ={zeta.toFixed(2)}</strong>
                  </span>
                </div>
                <div className="relative mt-2.5 h-6 overflow-hidden rounded-md bg-window px-1">
                  <motion.div
                    initial={{ x: 0 }}
                    animate={{ x: 200 }}
                    transition={cfg}
                    className="mt-1 size-4 rounded-sm bg-primary shadow-xs"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Cubic-Beziers */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              EASE Curves (DUR.slow = {DUR.slow}s)
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {CURVE_ENTRIES.map(([name, pts]) => {
                const [x1, y1, x2, y2] = pts;
                const d = `M 4 36 C ${4 + x1 * 32} ${36 - y1 * 32}, ${4 + x2 * 32} ${36 - y2 * 32}, 36 4`;
                return (
                  <div
                    key={`${name}-${raceKey}`}
                    className="rounded-lg border border-hairline bg-ticket-face p-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <code className="font-mono text-xs font-semibold text-foreground">
                          EASE.{name}
                        </code>
                        <div className="font-mono text-[10px] text-muted-foreground">
                          {EASE_CSS[name as keyof typeof EASE_CSS].replace('cubic-bezier', '')}
                        </div>
                      </div>
                      <svg viewBox="0 0 40 40" className="size-9 shrink-0 rounded bg-window p-0.5">
                        <path
                          d="M 4 36 L 36 4"
                          stroke="var(--border)"
                          strokeWidth="1"
                          strokeDasharray="2 2"
                          fill="none"
                        />
                        <path d={d} stroke="var(--primary)" strokeWidth="2" fill="none" />
                      </svg>
                    </div>
                    <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-window">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: DUR.slow, ease: pts }}
                        style={{ transformOrigin: 'left' }}
                        className="h-full w-full rounded-full bg-primary/80"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </DemoFrame>

      {/* Unified .laper-shimmer-band */}
      <DemoFrame
        title="Unified Compositor Shimmer"
        description="One transform-only .laper-shimmer-band primitive across the entire design system. Customize via CSS variables."
        badge=".laper-shimmer-band"
      >
        <div className="grid gap-5 md:grid-cols-[1fr_260px] md:items-center">
          <div className="flex flex-wrap items-center gap-4">
            <div
              className="relative overflow-hidden rounded-xl border border-hairline bg-ticket-face px-5 py-4"
              style={
                {
                  '--shimmer-peak': `${shimmerPeak}%`,
                  '--shimmer-duration': `${shimmerDur}s`,
                } as CSSProperties
              }
            >
              <span className="laper-shimmer-band" />
              <div className="relative flex items-center gap-2 text-sm font-medium text-foreground">
                <Sparkles className="size-4 text-primary" />
                <span>Generating storyboard frames…</span>
              </div>
              <p className="relative mt-1 text-xs text-muted-foreground">
                Host clips the band; zero duplicate border-radius.
              </p>
            </div>

            <div
              className="relative overflow-hidden rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary"
              style={
                {
                  '--shimmer-tint': 'var(--primary)',
                  '--shimmer-peak': `${Math.min(35, shimmerPeak + 8)}%`,
                  '--shimmer-duration': `${shimmerDur}s`,
                } as CSSProperties
              }
            >
              <span className="laper-shimmer-band" />
              <span className="relative">Primary-Tinted Pill</span>
            </div>
          </div>

          <div className="space-y-3 rounded-lg border border-hairline bg-ticket-face p-3.5 text-xs">
            <label className="block">
              <div className="flex justify-between text-muted-foreground">
                <span>--shimmer-peak</span>
                <span className="font-number font-semibold text-foreground">{shimmerPeak}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={30}
                value={shimmerPeak}
                onChange={(e) => setShimmerPeak(Number(e.target.value))}
                className="mt-1 w-full accent-primary"
              />
            </label>
            <label className="block">
              <div className="flex justify-between text-muted-foreground">
                <span>--shimmer-duration</span>
                <span className="font-number font-semibold text-foreground">{shimmerDur}s</span>
              </div>
              <input
                type="range"
                min={1}
                max={4.5}
                step={0.2}
                value={shimmerDur}
                onChange={(e) => setShimmerDur(Number(e.target.value))}
                className="mt-1 w-full accent-primary"
              />
            </label>
          </div>
        </div>
      </DemoFrame>

      {/* CSS Stagger Choreography */}
      <DemoFrame
        title="CSS Stagger Choreography"
        description="Pure CSS compositor-thread stagger driven by --stagger-i. Zero JS animation loops per item."
        badge=".stagger-item"
        actions={
          <button
            type="button"
            onClick={() => setStaggerKey((k) => k + 1)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
          >
            <Play className="size-3" />
            Deal Cards
          </button>
        }
      >
        <div className="mb-4 flex flex-wrap gap-1.5">
          {STAGGER_VARIANTS.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => {
                setStaggerVariant(v);
                setStaggerKey((k) => k + 1);
              }}
              className={cn(
                'rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors',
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
                className={`stagger-item stagger-item--${staggerVariant} rounded-xl border border-hairline bg-ticket-face p-3 shadow-card`}
              >
                <div className="font-mono text-xs text-primary">SCENE 0{idx + 1}</div>
                <div className="mt-1 text-sm font-medium text-foreground">Take #{idx + 1}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">INT. STUDIO</div>
              </div>
            );
          })}
        </div>
      </DemoFrame>

      {/* Zed-Inspired GlobalCaretLayer Lab */}
      <DemoFrame
        title="Global Smooth Caret Layer"
        description="Critically-damped 4-corner spring caret inspired by Zed. Click, arrow-jump, and type to feel trailing corners."
        badge={caretEnabled ? 'GlobalCaretLayer Active' : 'GlobalCaretLayer Off'}
      >
        {isWebKit && (
          <div className="mb-3 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-xs text-foreground">
            Safari/WebKit detected: GlobalCaretLayer intentionally yields to CoreAnimation hardware
            caret to guarantee 120fps scrolling. Test in Chromium or Firefox to see the spring trail.
          </div>
        )}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground">Animated Spring Caret (Default)</span>
              <span className="font-mono text-primary">caret-primary</span>
            </div>
            <input
              type="text"
              defaultValue="Use Home / End / Option+Arrow to jump the caret smoothly."
              className="glow-input w-full rounded-lg border border-border bg-input px-3 py-2 text-base text-foreground caret-primary"
            />
            <textarea
              rows={3}
              defaultValue={
                'EXT. ROOFTOP — GOLDEN HOUR\nMove across lines with Up/Down arrows and watch all four corners chase with zero overshoot.'
              }
              className="glow-input w-full rounded-lg border border-border bg-input px-3 py-2 text-base text-foreground caret-primary"
            />
          </div>

          <div className="space-y-2" {...{ [CARET_ATTR]: NATIVE_CARET }}>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground">Native Opt-Out Subtree</span>
              <code className="font-mono text-muted-foreground">data-caret=&quot;native&quot;</code>
            </div>
            <input
              type="text"
              defaultValue="This input opts out and uses the browser's native caret."
              className="glow-input w-full rounded-lg border border-border bg-input px-3 py-2 text-base text-foreground"
            />
            <div
              contentEditable
              suppressContentEditableWarning
              className="glow-input min-h-[78px] rounded-lg border border-border bg-input px-3 py-2 text-base text-foreground"
            >
              Native contentEditable region — any ancestor with <code>data-caret=&quot;native&quot;</code>{' '}
              restores the native cursor instantly.
            </div>
          </div>
        </div>
      </DemoFrame>
    </div>
  );
}
