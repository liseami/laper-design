import { useEffect, useState } from 'react';
import { ValuePill } from 'laper-design/signature';
import { SectionHeader, Specimen } from '../components/Specimen';

const SURFACE_TIERS = [
  {
    tier: '01',
    token: '--window',
    cls: 'bg-window',
    lightHex: '#f1f0ee',
    darkHex: '#0a0a09',
    role: 'Outer window chassis & icon rail ground',
  },
  {
    tier: '02',
    token: '--ticket-face',
    cls: 'bg-ticket-face',
    lightHex: '#faf9f8',
    darkHex: '#181716',
    role: 'Perforated sidebar ticket & recessed paper plane',
  },
  {
    tier: '03',
    token: '--panel',
    cls: 'bg-panel',
    lightHex: '#fefdfc',
    darkHex: '#1a1918',
    role: 'Primary elevated workspace canvas (SoftPanel)',
  },
  {
    tier: '04',
    token: '--card',
    cls: 'bg-card',
    lightHex: '#fefdfc',
    darkHex: '#272625',
    role: 'Structured cards, popovers & interactive plates',
  },
  {
    tier: '05',
    token: '--muted',
    cls: 'bg-muted',
    lightHex: '#f6f5f4',
    darkHex: '#272625',
    role: 'Quiet recessed wells, code pills & inactive chips',
  },
] as const;

const SEMANTIC_ACCENTS = [
  { token: '--primary', cls: 'bg-primary text-primary-foreground', name: 'Primary Accent', note: 'Primary action & active ring' },
  { token: '--tech-green', cls: 'bg-tech-green text-primary-foreground', name: 'Tech Accent', note: 'AI streaming & live presence' },
  { token: '--destructive', cls: 'bg-destructive text-destructive-foreground', name: 'Destructive', note: 'Irreversible delete & errors' },
  { token: '--warning', cls: 'bg-warning text-black', name: 'Warning', note: 'Draft state & offline caution' },
  { token: '--info', cls: 'bg-info text-white', name: 'Info', note: 'Neutral system annotations' },
] as const;

const UI_TYPE_STEPS = [
  { token: 'text-2xl', px: '20px', role: 'Section Heading Large', sample: 'Act I — The Opening Image' },
  { token: 'text-xl', px: '16px', role: 'Modal Title / Panel Header', sample: 'EXT. HARBOR PIER — DAWN' },
  { token: 'text-lg', px: '14px', role: 'Subtitle / Emphasis', sample: 'Scene breakdown & lens blocking notes' },
  { token: 'text-base', px: '13px', role: 'Default UI Body & Controls', sample: 'Buttons, inputs, inspectors, and primary labels' },
  { token: 'text-sm', px: '12px', role: 'Secondary Description', sample: 'Metadata, helper hints, and menu subtitles' },
  { token: 'text-xs', px: '10px', role: 'Caption / Badge / Keycap', sample: 'SCENE 04 · 24 FPS · CRDT SYNCED' },
] as const;

const RADII = [
  { label: 'rounded-sm', cls: 'rounded-sm', value: '4px' },
  { label: 'rounded-md', cls: 'rounded-md', value: '6px' },
  { label: 'rounded-lg', cls: 'rounded-lg', value: '8px' },
  { label: 'rounded-xl', cls: 'rounded-xl', value: '12px' },
  { label: 'rounded-2xl', cls: 'rounded-2xl', value: '24px' },
  { label: 'rounded-window', cls: 'rounded-window', value: '17.7px' },
  { label: 'rounded-full', cls: 'rounded-full', value: '9999px' },
] as const;

const SURFACE_CODE = `/* Warm paper (light) & obsidian (dark) elevation without blur storms */
<div className="bg-window p-[var(--shell-gap)]">
  <aside className="bg-ticket-face border border-hairline rounded-window" />
  <main className="bg-panel border border-hairline rounded-window">
    <section className="bg-card border border-hairline rounded-xl shadow-card" />
  </main>
</div>`;

const GLOW_CODE = `<input
  type="text"
  className="glow-input w-full rounded-lg border border-border bg-input px-3.5 py-2.5 text-base"
  placeholder="INT. SOUNDSTAGE 4 — DAY"
/>`;

function formatTimecode(frameCount: number): string {
  const fps = 24;
  const frames = frameCount % fps;
  const totalSec = Math.floor(frameCount / fps);
  const secs = totalSec % 60;
  const mins = Math.floor(totalSec / 60) % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `00:${pad(mins)}:${pad(secs)}:${pad(frames)}`;
}

export function SurfacesSection() {
  const [frameCount, setFrameCount] = useState(24 * (42 * 60 + 18) + 9);
  const [supportsSquircle, setSupportsSquircle] = useState(false);

  useEffect(() => {
    if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function') {
      setSupportsSquircle(CSS.supports('corner-shape', 'squircle'));
    }
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setFrameCount((f) => f + 1);
    }, 250);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="space-y-12">
      <SectionHeader
        eyebrow="03 · FOUNDATION"
        title="Surfaces, Typography & Geometry"
        description="Depth emerges from five calibrated warm-neutral paper planes and 1px hairlines rather than drop-shadow soup, paired with a dense desktop UI scale, screenplay Courier Prime, and continuous-curvature squircles."
        importPath="laper-design/styles"
        stats={[
          { value: '5 tiers', label: 'warm paper surface ladder' },
          { value: '10–20px', label: 'compressed UI scale' },
          { value: 'squircle', label: 'corner geometry + fallback' },
        ]}
      />

      {/* 01 · Five-Tier Surface Ladder */}
      <Specimen
        id="surface-ladder"
        index="01"
        title="Five-Tier Warm Paper Surface Ladder"
        subtitle="Toggle Light / Dark mode from the left NavRail to inspect how all five warm paper planes invert into calibrated warm obsidian while preserving hairline contrast."
        importPath=":root / .dark"
        surface="window"
        code={SURFACE_CODE}
      >
        <div className="space-y-6">
          {/* Architectural Nested Elevation Proof */}
          <div className="rounded-window border border-hairline bg-window p-4">
            <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-muted-foreground">
              <span>TIER 01 · --window</span>
              <span>outer chassis</span>
            </div>
            <div className="rounded-window border border-hairline bg-ticket-face p-4">
              <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                <span>TIER 02 · --ticket-face</span>
                <span>sidebar ticket plane</span>
              </div>
              <div className="rounded-xl border border-hairline bg-panel p-4">
                <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                  <span>TIER 03 · --panel</span>
                  <span>primary workspace canvas</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-hairline bg-card p-3.5 shadow-card">
                    <div className="font-mono text-[10px] font-semibold text-primary">
                      TIER 04 · --card
                    </div>
                    <p className="mt-1 text-[12px] text-muted-foreground">
                      Elevated cards, popovers &amp; dialog surfaces.
                    </p>
                  </div>
                  <div className="rounded-xl border border-hairline bg-muted p-3.5">
                    <div className="font-mono text-[10px] font-semibold text-foreground">
                      TIER 05 · --muted
                    </div>
                    <p className="mt-1 text-[12px] text-muted-foreground">
                      Recessed wells, code tags &amp; quiet status tracks.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Token Reference Grid */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {SURFACE_TIERS.map((s) => (
              <div
                key={s.token}
                className="overflow-hidden rounded-xl border border-hairline bg-panel"
              >
                <div className={`h-14 w-full border-b border-hairline ${s.cls}`} />
                <div className="p-3">
                  <div className="flex items-center justify-between gap-1">
                    <code className="font-mono text-[11px] font-semibold text-foreground">
                      {s.token}
                    </code>
                    <span className="font-mono text-[10px] text-rail-glyph">{s.tier}</span>
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-muted-foreground">
                    {s.lightHex} / {s.darkHex}
                  </div>
                  <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">
                    {s.role}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Semantic Accents */}
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {SEMANTIC_ACCENTS.map((accent) => (
              <div
                key={accent.token}
                className={`rounded-xl px-3.5 py-3 shadow-xs ${accent.cls}`}
              >
                <div className="text-[12px] font-semibold">{accent.name}</div>
                <div className="mt-0.5 font-mono text-[10px] opacity-85">{accent.token}</div>
                <div className="mt-1.5 text-[11px] opacity-80">{accent.note}</div>
              </div>
            ))}
          </div>
        </div>
      </Specimen>

      {/* 02 · Compressed UI Type Ladder vs Editorial Screenplay & Tabular Numerals */}
      <Specimen
        id="typography"
        index="02"
        title="Compressed UI Scale vs. Editorial Screenplay"
        subtitle="Laper intentionally compresses interface text (10px–20px) for dense creative workspaces, contrasting against Courier Prime screenplay formatting and locked tabular numerals."
        importPath="@theme inline · font-screenplay · font-number"
        surface="panel"
      >
        <div className="space-y-6">
          <div className="divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-background">
            {UI_TYPE_STEPS.map((step) => (
              <div
                key={step.token}
                className="grid gap-2 px-4 py-3.5 sm:grid-cols-[160px_1fr] sm:items-baseline"
              >
                <div className="flex items-center gap-2">
                  <code className="font-mono text-[11px] font-semibold text-primary">
                    {step.token}
                  </code>
                  <span className="font-number text-[11px] text-muted-foreground">{step.px}</span>
                </div>
                <div className="min-w-0">
                  <div className={`${step.token} font-medium text-foreground`}>{step.sample}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">{step.role}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Screenplay Courier vs Tabular Numerals */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-hairline bg-ticket-face p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
                  font-screenplay · Courier Prime
                </span>
                <ValuePill tone="neutral">12pt Standard</ValuePill>
              </div>
              <div className="mt-4 space-y-2.5 font-screenplay text-[13.5px] leading-[1.6] text-foreground">
                <div className="font-bold tracking-wide">INT. EDITING BAY — NIGHT</div>
                <p className="m-0">
                  Rain hammers the skylight. A warm CRT glow illuminates stacks of hand-annotated
                  index cards taped across the corkboard.
                </p>
                <div className="pl-12 pt-1">
                  <div className="font-bold">ELENA</div>
                  <div className="italic text-muted-foreground">(without looking up)</div>
                  <div>Trim six frames from the harbor cut. Let the silence land.</div>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-hairline bg-ticket-face p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
                  .text-price &amp; .font-number (tnum + lnum)
                </span>
                <ValuePill tone="success">Zero Jitter</ValuePill>
              </div>
              <div className="my-5 space-y-3">
                <div className="flex items-baseline gap-3">
                  <span className="text-price">$24</span>
                  <span className="text-[13px] text-muted-foreground">/ seat · studio tier</span>
                </div>
                <div className="rounded-lg border border-hairline bg-panel px-3.5 py-2.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Live 24fps SMPTE Timecode
                  </div>
                  <div className="mt-1 font-number text-[22px] font-semibold tracking-tight text-foreground">
                    {formatTimecode(frameCount)}
                  </div>
                </div>
              </div>
              <p className="text-[12px] text-muted-foreground">
                Tabular lining numerals prevent horizontal jitter in running timers, shot counters,
                and ledger tables.
              </p>
            </div>
          </div>
        </div>
      </Specimen>

      {/* 03 · Squircle Radii & Edge Glow */}
      <Specimen
        id="squircles"
        index="03"
        title="Squircle Radii & Primary Edge Glow"
        subtitle="Applies CSS corner-shape: squircle globally on rounded utilities with automatic @supports fallbacks for browsers without native superellipse support."
        importPath="corner-shape: squircle · .glow-input"
        surface="dot-grid"
        code={GLOW_CODE}
        controls={
          <ValuePill tone={supportsSquircle ? 'success' : 'neutral'}>
            {supportsSquircle ? 'Native Squircle Active' : 'Fallback Radii Active'}
          </ValuePill>
        }
      >
        <div className="space-y-8">
          <div className="flex flex-wrap items-end gap-5">
            {RADII.map((r) => (
              <div key={r.label} className="flex flex-col items-center gap-2">
                <div
                  className={`flex size-16 items-center justify-center border border-hairline-strong bg-panel shadow-card ${r.cls}`}
                >
                  <span className="size-2 rounded-full bg-primary/75" />
                </div>
                <div className="text-center">
                  <code className="block font-mono text-[11px] font-medium text-foreground">
                    {r.label}
                  </code>
                  <span className="font-mono text-[10px] text-muted-foreground">{r.value}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 border-t border-hairline pt-6 md:grid-cols-2">
            <div>
              <label className="block text-[12px] font-medium text-foreground">
                Hover or focus <code>.glow-input</code>
              </label>
              <input
                type="text"
                defaultValue="INT. SOUNDSTAGE 4 — GOLDEN HOUR"
                className="glow-input mt-2 w-full rounded-xl border border-border bg-input px-3.5 py-2.5 text-[13.5px] text-foreground"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-foreground">
                Focus glow on multiline screenplay notes
              </label>
              <textarea
                rows={2}
                defaultValue="Keep camera low on dolly track; push in 12% as the lighthouse beam sweeps past."
                className="glow-input mt-2 w-full resize-none rounded-xl border border-border bg-input px-3.5 py-2.5 text-[13px] text-foreground"
              />
            </div>
          </div>
        </div>
      </Specimen>
    </div>
  );
}
