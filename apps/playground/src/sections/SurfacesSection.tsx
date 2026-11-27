import { DemoFrame } from '../components/DemoFrame';

const SURFACES = [
  { name: '--window', cls: 'bg-window', desc: 'Outer shell & navigation rail ground' },
  { name: '--ticket-face', cls: 'bg-ticket-face', desc: 'Sidebar ticket & secondary paper plane' },
  { name: '--panel', cls: 'bg-panel', desc: 'Primary elevated workspace canvas' },
  { name: '--card', cls: 'bg-card', desc: 'Cards, popovers, and structured containers' },
  { name: '--muted', cls: 'bg-muted', desc: 'Quiet recessed wells & inactive pills' },
  { name: '--sidebar-selected', cls: 'bg-sidebar-selected', desc: 'Selected navigation keycaps' },
];

const ACCENTS = [
  { name: '--primary', cls: 'bg-primary text-primary-foreground', label: 'Primary (Racing Green)' },
  { name: '--tech-green', cls: 'bg-tech-green text-white', label: 'Tech Green (AI / Live)' },
  { name: '--destructive', cls: 'bg-destructive text-destructive-foreground', label: 'Destructive' },
  { name: '--warning', cls: 'bg-warning text-black', label: 'Warning' },
  { name: '--info', cls: 'bg-info text-white', label: 'Info' },
];

const TYPE_STEPS = [
  { token: 'text-2xl', px: '20px', role: 'Section Heading Large', sample: 'Act I — The Opening Image' },
  { token: 'text-xl', px: '16px', role: 'Modal Title / Card Heading', sample: 'EXT. HARBOR PIER — DAWN' },
  { token: 'text-lg', px: '14px', role: 'Subtitle / Emphasis', sample: 'Scene breakdown & camera notes' },
  { token: 'text-base', px: '13px', role: 'Default UI Body & Form Fields', sample: 'Buttons, inputs, panel headers, and primary labels' },
  { token: 'text-sm', px: '12px', role: 'Secondary Description', sample: 'Muted metadata, helper text, and menu items' },
  { token: 'text-xs', px: '10px', role: 'Caption / Badge / Keycap', sample: 'SCENE 04 · 24 FPS · SYNCED' },
];

const RADII = [
  { label: 'rounded-sm', cls: 'rounded-sm' },
  { label: 'rounded-md', cls: 'rounded-md' },
  { label: 'rounded-lg', cls: 'rounded-lg' },
  { label: 'rounded-xl', cls: 'rounded-xl' },
  { label: 'rounded-2xl', cls: 'rounded-2xl' },
  { label: 'rounded-window', cls: 'rounded-window' },
  { label: 'rounded-full', cls: 'rounded-full' },
];

export function SurfacesSection() {
  return (
    <div className="space-y-6">
      <DemoFrame
        title="Semantic Surface Ladder"
        description="Toggle Light / Dark mode in the sidebar to inspect how every warm-neutral plane shifts seamlessly."
        badge=":root / .dark"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SURFACES.map((surface) => (
            <div
              key={surface.name}
              className="overflow-hidden rounded-xl border border-hairline bg-panel"
            >
              <div className={`h-16 w-full border-b border-hairline ${surface.cls}`} />
              <div className="p-3">
                <code className="font-mono text-xs font-semibold text-foreground">
                  {surface.name}
                </code>
                <p className="mt-0.5 text-xs text-muted-foreground">{surface.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {ACCENTS.map((accent) => (
            <div
              key={accent.name}
              className={`rounded-lg px-3 py-2.5 text-xs font-medium shadow-xs ${accent.cls}`}
            >
              <div>{accent.label}</div>
              <div className="mt-0.5 font-mono opacity-80">{accent.name}</div>
            </div>
          ))}
        </div>
      </DemoFrame>

      <DemoFrame
        title="Compressed Desktop Typography Ladder"
        description="High-information-density editorial scale (xs=10px through 2xl=20px) plus tabular numerals and screenplay Courier."
        badge="@theme inline"
      >
        <div className="divide-y divide-hairline overflow-hidden rounded-lg border border-hairline bg-panel">
          {TYPE_STEPS.map((step) => (
            <div
              key={step.token}
              className="grid gap-2 px-4 py-3 sm:grid-cols-[150px_1fr] sm:items-baseline"
            >
              <div className="flex items-center gap-2">
                <code className="font-mono text-xs font-semibold text-primary">{step.token}</code>
                <span className="font-number text-xs text-muted-foreground">{step.px}</span>
              </div>
              <div className="min-w-0">
                <div className={`${step.token} font-medium text-foreground`}>{step.sample}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{step.role}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-hairline bg-ticket-face p-4">
            <div className="text-xs font-medium text-muted-foreground">.text-price &amp; .font-number</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-price">$24</span>
              <span className="font-number text-sm text-muted-foreground">
                00:42:18:09 · 1,284 scenes
              </span>
            </div>
          </div>
          <div className="rounded-lg border border-hairline bg-ticket-face p-4">
            <div className="text-xs font-medium text-muted-foreground">font-screenplay</div>
            <p className="mt-2 font-screenplay text-sm leading-relaxed text-foreground">
              INT. EDITING BAY — NIGHT
              <br />
              A warm monitor glow illuminates rows of hand-annotated index cards.
            </p>
          </div>
        </div>
      </DemoFrame>

      <DemoFrame
        title="Squircle Radii & Edge Glow"
        description="Uses CSS corner-shape: squircle with automatic @supports fallbacks for Safari and Firefox."
        badge="squircle + --glow-primary"
      >
        <div className="flex flex-wrap items-center gap-3">
          {RADII.map((r) => (
            <div key={r.label} className="flex flex-col items-center gap-1.5">
              <div
                className={`flex size-16 items-center justify-center border border-hairline-strong bg-ticket-face shadow-card ${r.cls}`}
              >
                <span className="size-2 rounded-full bg-primary/70" />
              </div>
              <code className="font-mono text-xs text-muted-foreground">{r.label}</code>
            </div>
          ))}
        </div>

        <div className="mt-5 max-w-md">
          <label className="block text-xs font-medium text-muted-foreground">
            Hover or focus to inspect <code>.glow-input</code> (<code>--glow-primary</code>)
          </label>
          <input
            type="text"
            defaultValue="INT. SOUNDSTAGE 4 — DAY"
            className="glow-input mt-1.5 w-full rounded-lg border border-border bg-input px-3 py-2 text-base text-foreground"
          />
        </div>
      </DemoFrame>
    </div>
  );
}
