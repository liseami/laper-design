<p align="center">
  <a href="https://github.com/liseami/laper-design">
    <img src=".github/assets/logo.svg" alt="Laper Design" width="112">
  </a>
</p>

<h1 align="center">Laper Design</h1>

<p align="center">
  <b>A tactile cinema &amp; editorial paper design system for React and Tailwind CSS v4.</b><br>
  <sub>触感电影与编辑纸张设计系统：暖纸表面、零过冲物理、AI 原生流式组件。</sub>
</p>

<p align="center">
  <a href="#quick-start"><b>Quick start</b></a> ·
  <a href="#gallery">Gallery</a> ·
  <a href="#the-idea">The idea</a> ·
  <a href="#whats-inside">What's inside</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#tech-stack">Tech stack</a> ·
  <a href="#credits">Credits</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18%20%C2%B7%2019-149eca?logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind%20CSS-v4-06b6d4?logo=tailwindcss&logoColor=white">
  <img alt="Radix UI" src="https://img.shields.io/badge/Radix%20UI-primitives-161618?logo=radixui&logoColor=white">
  <img alt="Framer Motion" src="https://img.shields.io/badge/Framer%20Motion-12-0055ff?logo=framer&logoColor=white">
  <br>
  <img alt="Bun" src="https://img.shields.io/badge/Bun-1.3-f9f1e1?logo=bun&logoColor=black">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white">
  <img alt="WebGL" src="https://img.shields.io/badge/WebGL2%20%C2%B7%20OGL-effects-990000?logo=webgl&logoColor=white">
  <img alt="Lucide" src="https://img.shields.io/badge/icons-Lucide-f56565?logo=lucide&logoColor=white">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-1a4a35">
</p>

---

Laper Design is a standalone, tree-shakeable React component library. It comes out of a collaborative filmmaking and screenwriting studio. It replaces glassmorphism and bouncy SaaS defaults with warm paper surfaces, compressed editorial type, critically damped motion, and AI-native streaming primitives.

It ships as one npm package with 12 subpath exports. You import only what you use.

<p align="center">
  <img src=".github/assets/screenshots/overview-light.webp" alt="Laper Design playground overview in the light paper theme: NavRail, ticket sidebar with theme accent picker, and the hero card" width="100%">
  <br>
  <sub>The playground in the light paper theme. Run <code>bun run dev</code> to open it locally.</sub>
</p>

## Contents

- [Quick start](#quick-start)
- [Gallery](#gallery)
- [The idea](#the-idea)
- [What's inside](#whats-inside)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Design laws](#design-laws)
- [Local development](#local-development)
- [Credits](#credits)
- [FAQ](#faq)
- [License](#license)

## Quick start

```bash
bun add laper-design framer-motion lucide-react
# or: npm install laper-design framer-motion lucide-react
```

**1. Import the styles once.**

```css
/* app.css */
@import "tailwindcss";
@import "laper-design/styles";
```

Toggle dark mode with `.dark` on `<html>`.

**2. Mount the global layers once at the root.**

```tsx
import { GlobalCaretLayer } from "laper-design/caret";
import { GlobalTooltipLayer, TooltipProvider } from "laper-design/primitives";

export function App({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={600} skipDelayDuration={300}>
      <GlobalCaretLayer />
      <GlobalTooltipLayer />
      {children}
    </TooltipProvider>
  );
}
```

**3. Compose.**

```tsx
import { Button, Input } from "laper-design/primitives";
import { Keycap, ReceiptBarcode, ReceiptHeader, ReceiptLine, ReceiptPaper, ReceiptSection, ReceiptTear } from "laper-design/signature";
import { ThinkingTrace } from "laper-design/ai";

export function StudioPreview() {
  return (
    <div className="bg-window min-h-screen p-8 text-foreground">
      <ReceiptPaper className="mx-auto max-w-sm">
        <ReceiptHeader title="SCENE 042" subtitle="INT. STUDIO — NIGHT" />
        <ReceiptTear />
        <ReceiptSection>
          <ReceiptLine label="Status" value={<Keycap color="#1a4a35">LOCKED</Keycap>} />
          <ReceiptBarcode seed="LPR-042-003" variant="inked" />
        </ReceiptSection>
      </ReceiptPaper>

      <div className="mx-auto mt-6 max-w-sm space-y-3">
        <ThinkingTrace streaming activeLabel="Evaluating scene pacing" text="Tightening dialogue rhythm..." />
        <Input placeholder="Scene note (smooth caret active)..." />
        <Button onClick={async () => { /* loading state is automatic */ }}>Commit Revision</Button>
      </div>
    </div>
  );
}
```

### Optional peers

Each optional peer is needed only by the subpath that uses it.

| Peer | Needed by |
| --- | --- |
| `lucide-react` | Icons in `primitives`, `signature`, `ai` |
| `framer-motion` | `motion`, `ai`, `charts`, `AnimatedList` |
| `@tanstack/react-table` | `RecordsTable` |
| `overlayscrollbars` · `overlayscrollbars-react` | `ScrollArea` / `LaperScrollArea` |
| `react-day-picker` | `Calendar`, `DatePicker` |
| `slot-text` | `TextMorph` |
| `ogl` | `Aurora`, `RippleWave` |
| `modern-screenshot` | `Dust` particle dissolution |
| `d3-scale` · `d3-shape` | `charts` |

## Gallery

<table>
  <tr>
    <td width="50%"><img src=".github/assets/screenshots/signature.webp" alt="Signature UI: receipt paper call sheet, raised stub with radial-mask notches, and release ticket"><br><sub><b>Signature UI</b> · radial-mask receipts, inked barcodes, release tickets</sub></td>
    <td width="50%"><img src=".github/assets/screenshots/ai-dark.webp" alt="AI primitives in dark theme: streaming ThinkingTrace with PixelLoader and blur-tail StreamText"><br><sub><b>AI primitives</b> · ThinkingTrace, PixelLoader, StreamText blur-tail</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src=".github/assets/screenshots/primitives.webp" alt="Primitives: eleven Button variants, sizes, async Promise loading, circle buttons, and keyboard keys"><br><sub><b>Primitives</b> · 11 Button variants, Promise loading, keycaps</sub></td>
    <td width="50%"><img src=".github/assets/screenshots/colors.webp" alt="37-color honeycomb spectrum with live WCAG 2.1 contrast inspector"><br><sub><b>Color spectrum</b> · 37-hue honeycomb, live WCAG 2.1 audit</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src=".github/assets/screenshots/charts.webp" alt="Dither-kit area and bar charts with Bayer-dithered fills"><br><sub><b>Dither charts</b> · Bayer-dithered Canvas, theme-token palette</sub></td>
    <td width="50%"><img src=".github/assets/screenshots/effects.webp" alt="WebGL shader theater in dark theme with Aurora background"><br><sub><b>Effects</b> · OGL Aurora theater, viewport-gated</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src=".github/assets/screenshots/overview-dark.webp" alt="Playground overview in the dark obsidian theme"><br><sub><b>Dark obsidian theme</b> · same tokens, one <code>.dark</code> class</sub></td>
    <td width="50%"><img src=".github/assets/screenshots/charts-dark.webp" alt="Pie and radar dither charts in dark theme"><br><sub><b>Polar charts</b> · PieChart, RadarChart in dark mode</sub></td>
  </tr>
</table>

## The idea

Most component kits look like a SaaS dashboard. Glass cards blur over glass cards. Springs overshoot and wobble. AI output arrives as a spinner and then a wall of text.

Laper Design treats the screen as **paper on a desk in a dark theater**.

1. **Depth comes from paper, not blur.** Three warm surface steps separate shell, sidebar, and workspace. Repeated cards never get `backdrop-filter`.
2. **Motion settles, it never bounces.** Every spring is critically damped or overdamped (`ζ ≥ 1`). Every bezier keeps `y ≤ 1`. Fast launch, decisive approach, no wobble.
3. **AI work is visible while it streams.** Reasoning, tool calls, and tokens each get a primitive. The user sees the agent think, call, and write.
4. **The library stays a library.** No routing, no API client, no state store, no i18n runtime, no proprietary icons. Strings come through optional `labels` props.

## What's inside

| Subpath | What you get |
| --- | --- |
| `laper-design/styles` | Tailwind v4 `@theme` tokens, light/dark surface ladder, squircles, `.laper-shimmer-band`, menu and tooltip motion |
| `laper-design/tokens` | 37-color honeycomb spectrum (`laperColors`), contrast and picking helpers, Theme Accent Engine |
| `laper-design/motion` | `DUR`, `EASE`, `EASE_CSS`, `SPRING`, `TRANSITION`, `VARIANTS`, `SCALE`, `CARET`, `DUST` |
| `laper-design/caret` | `GlobalCaretLayer`: a 4-corner spring caret for inputs, textareas, and `contenteditable` |
| `laper-design/utils` | `cn`, `RENDER_CAPS`, dark-mode and visibility subscriptions, `createFrameTask` |
| `laper-design/hooks` | `useAsyncSubmit`, `useResizableWidth`, `useScrollEdges`, `useDomSelectionRect` |
| `laper-design/primitives` | Radix-based buttons, inputs, menus, tooltips, overlays, `NavRail`, `SoftPanel`, skeletons |
| `laper-design/signature` | `Receipt*`, `Ticket`, `Keycap`, `WoolRope`, `CardEars`, `LetterPaper`, `A4PaperStack`, `RecordsTable`, `CommandPalette` |
| `laper-design/ai` | `ThinkingTrace`, `ToolTrace`, `GlideMenu`, `StreamText`, `PixelLoader`, `CodeBlock`, `ShimmerText` |
| `laper-design/effects` | `Aurora`, `RippleWave`, `LiquidGlass`, `DotGrid`, `HeroDotBackground`, `Dust`, `FractalDots` |
| `laper-design/charts` | `AreaChart`, `LineChart`, `BarChart`, `Sparkline`, `PieChart`, `RadarChart`, `ChartTooltip` |
| `laper-design` | Root barrel that re-exports the 10 runtime subpaths with zero name collisions |

<details>
<summary><b>Full component catalog</b></summary>

**Primitives** — `Button` (Promise loading, `href`/`asChild`), `CircleButton`, `IconButton`, `MediaActionButton`, `MediaActionBar`, `MenuRowButton`, `Input`, `Textarea`, `Label`, `RadioGroup`, `Select`, `DropdownSelect`, `Toggle`, `OptionRow`, `FormSection`, `FormField`, `NumberStepper`, `ChipsInput`, `Calendar`, `DatePicker`, `RenameInput`, `DropdownMenu`, `ContextMenu`, `Popover`, `Tooltip`/`Tip`, `GlobalTooltipLayer`, `AnchoredBubble`, `Alert`, `AlertModal`, `Toast`, `SoftPanel`, `NavRail`, `ResizeHandle`, `Card`, `Tabs`, `ScrollArea`, `ScrollEdgeFade`, `Separator`, `SegmentedControl`, `SegmentedPager`, `Avatar`, `Badge`, `Tag`, `CountBadge`, `Progress`, `CircularProgress`, `StatusDot`, `StatusIndicator`, `Loading`, `BeatLoading`, `Skeleton`, `Pagination`, `KeyboardHint`, `KeyboardKey`, `EmptyState`

**Signature** — `ReceiptPaper`, `ReceiptTear`, `ReceiptHeader`, `ReceiptSection`, `ReceiptLine`, `ReceiptSignedStub`, `ReceiptChangelogCard`, `ReceiptBarcode` (`flat`/`inked`/`meter`), `Ticket`, `TicketTool`, `LetterPaper`, `A4PaperContainer`, `A4PaperStack`, `Keycap`, `CuteTag`, `WoolRope`, `WoolEyelet`, `CardEars`, `HoneycombColorPicker`, `AvatarGenerator`, `TextMorph`, `RecordsTable`, `RecordsFilterBar`, `GridTable`, `CommandPalette`, `TableOfContents`, `AnimatedList`, `EntityChip`, `Monogram`, `ValuePill`, `SelectionCapsule`

**AI** — `ThinkingTrace`, `ToolTrace`, `GlideMenu`, `GlideMenuRow`, `StreamText`, `PixelLoader` (`drive`/`dots`/`orbit`/`equalizer`), `CodeBlock`, `ShimmerText`

**Effects** — `Aurora`, `RippleWave` (OGL WebGL, SSR-safe, context released on unmount), `LiquidGlass`, `DotGrid`, `HeroDotBackground`, `Dust` (WebGL2 particle dissolution: `DustStage`, `dissolve`, `dustAway`, ...), `FractalDots` (Newton fractal dot matrix on an OffscreenCanvas Blob Worker)

**Charts** — `AreaChart`, `LineChart`, `BarChart`, `Sparkline`, `PieChart`, `RadarChart`, `Area`, `Line`, `Bar`, `Pie`, `Radar`, `Grid`, `XAxis`, `YAxis`, `Legend`, `ChartTooltip`, `CHART_MOTION`, `useDitherMotion`

</details>

## Architecture

```
                         your React 18 / 19 app
                                   │
            @import "laper-design/styles"   ·   import from subpaths
                                   │
   ┌───────────────────────────────┼────────────────────────────────┐
   │                        laper-design                            │
   │                                                                │
   │   primitives    signature    ai    effects    charts           │  components
   │        │            │        │        │          │             │
   │        └────────────┴────┬───┴────────┴──────────┘             │
   │                          ▼                                     │
   │          caret     hooks     utils (createFrameTask)           │  runtime
   │                          │                                     │
   │                          ▼                                     │
   │        tokens (37 colors)      motion (ζ ≥ 1)                  │  truth
   │                          │                                     │
   │                          ▼                                     │
   │   styles: @theme tokens · paper ladder · squircles · shimmer   │  CSS
   └────────────────────────────────────────────────────────────────┘
          │                                  │
          ▼                                  ▼
   Radix UI · Framer Motion           OGL · d3 · vendored dither-kit
```

- **Dependencies point down.** Components depend on runtime helpers. Runtime helpers depend on tokens and motion. Tokens and motion depend on nothing.
- **One motion truth.** `motion/` holds every duration, curve, and spring. CSS `@theme` curves mirror it value for value.
- **One frame loop.** Canvas and WebGL surfaces run on `createFrameTask`. A hidden tab or an off-screen canvas costs zero `requestAnimationFrame` calls.
- **Subpaths are tree-shake boundaries.** Each optional peer is imported only inside the subpath that needs it.
- **The playground is not the package.** `apps/playground` is a Vite app for visual checks. Its `vendor/` folder holds third-party demos that never ship to npm.

## Tech stack

| Layer | Technology |
| --- | --- |
| Language | TypeScript 5.9, `strict` + `verbatimModuleSyntax` |
| UI runtime | React 18 · 19 (playground on React 19.3) |
| Styling | Tailwind CSS 4.3 (`@theme`, `@custom-variant dark`), CSS `corner-shape: squircle` with WebKit fallback |
| Accessible primitives | Radix UI (dropdown, context menu, popover, select, tabs, tooltip, scroll area, ...) |
| Motion | Framer Motion 12, critically damped springs, compositor-only CSS keyframes |
| Icons | Lucide React 0.562 |
| WebGL | OGL 1.0 (Aurora, RippleWave), raw WebGL2 (Dust), OffscreenCanvas Blob Worker (FractalDots) |
| Charts | Vendored dither-kit on Canvas 2D, d3-scale 4, d3-shape 3 |
| Tables | TanStack Table 8.21 |
| Build | tsup 8.5 (ESM + `.d.ts`, CSS bundling) |
| Playground | Vite 7.3, `@vitejs/plugin-react`, `@tailwindcss/vite` |
| Workspace | Bun 1.3 workspaces, `bun test` |
| Quality | ESLint 9 flat config (`--max-warnings=0`), GitHub Actions CI |

## Design laws

<details>
<summary><b>Surface ladder &amp; brand anchor</b></summary>

| Token | Role | Light | Dark |
| --- | --- | --- | --- |
| `--window` | Outer shell & nav rail | `#f1f0ee` | `#0a0a09` |
| `--ticket-face` | Sidebar ticket | `#faf9f8` | `#181716` |
| `--panel` | Workspace card | `#fefdfc` | `#1a1918` |
| `--card` / `--popover` | Cards & menus | `#fefdfc` | `#272625` |
| `--foreground` | Primary ink | `#0a0a09` | `#fbfaf9` |
| `--muted-foreground` | Secondary ink | `#72716f` | `#a2a19f` |
| `--primary` | Racing Green | `#1a4a35` | `#34b374` |
| `--border` | Control border | `#e6e5e3` | `#393837` |

</details>

<details>
<summary><b>Compressed editorial type scale</b></summary>

| Token | Size | Role |
| --- | --- | --- |
| `--text-xs` | 10px | Captions, badges, `kbd` |
| `--text-sm` | 12px | Secondary copy, menu items |
| `--text-base` | 13px | Body, buttons, inputs |
| `--text-lg` | 14px | Subtitles |
| `--text-xl` | 16px | Modal and card titles |
| `--text-2xl` | 20px | Section headings |

</details>

<details>
<summary><b>Zero-overshoot motion (ζ ≥ 1)</b></summary>

- Every spring satisfies $\zeta = \frac{\text{damping}}{2\sqrt{\text{stiffness} \cdot \text{mass}}} \ge 1$.
- Every cubic-bezier control point satisfies $y \le 1$.
- CSS curves (`--ease-settle`, `--ease-drawer`, `--ease-entrance`, `--ease-glide`, `--ease-snap`, `--ease-standard`, `--ease-arrive`) mirror JS `EASE` / `EASE_CSS`.
- Pointer-follow and drag-follow springs are the only documented exception.

</details>

<details>
<summary><b>One shimmer primitive</b></summary>

Every loading sweep uses `.laper-shimmer-band` (`transform: translateX` on a linear curve). The host owns `position: relative`, `overflow: hidden`, and the radius.

```tsx
<div className="relative overflow-hidden rounded-lg bg-muted px-3 py-1.5">
  <span className="laper-shimmer-band" aria-hidden="true" />
  <span>Loading...</span>
</div>
```

Tune it with `--shimmer-tint`, `--shimmer-peak`, and `--shimmer-duration`. Never add another shimmer `@keyframes`.

</details>

<details>
<summary><b>Caret escape hatch</b></summary>

`<GlobalCaretLayer />` attaches to focused inputs, textareas, and `contenteditable` roots. Safari and WebKit keep the native caret. Opt any field out:

```tsx
<Input nativeCaret placeholder="Native browser caret" />
<div data-caret="native">...</div>
```

</details>

## Local development

```bash
bun install          # install workspace dependencies
bun run build:pkg    # build the package (the playground reads dist/)
bun run dev          # playground at http://localhost:5178
bun run typecheck    # package + playground
bun run lint         # ESLint, zero warnings
bun run test         # bun unit tests
bun run build        # package + playground bundle
```

Read [CONTRIBUTING.md](./CONTRIBUTING.md) before you open a pull request. AI agents read [AGENTS.md](./AGENTS.md) first.

## Credits

Laper Design stands on open-source work. [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) lists every source, author, and license.

**Shipped in the npm package**

- **Charts** — [dither-kit](https://github.com/Boring-Software-Inc/dither-kit) by Boring Software Inc. (MIT), vendored at commit `5ac0029`. Docs at [tripwire.sh/dither-kit](https://tripwire.sh/dither-kit). See [VENDOR.md](./packages/laper-design/src/charts/dither-kit/VENDOR.md).
- **Caret physics** — [vscode-neovide-cursor](https://github.com/LengineerC/vscode-neovide-cursor) by LengineerC (MIT), as adopted in [Zed](https://zed.dev)'s cursor animation.
- **Aurora noise** — [webgl-noise](https://github.com/ashima/webgl-noise) by Ian McEwan, Ashima Arts (MIT).

**Playground-only demos (not in the npm package)**

- **React Bits** — [reactbits.dev](https://reactbits.dev) by David Haz: Blur Text, Shiny Text, Waves, Electric Border, Prismatic Burst. React Bits uses **MIT + Commons Clause**, which forbids redistributing its components in a bundle. The playground keeps attributed copies in `apps/playground/src/vendor/react-bits/`. The `laper-design` package does not export them. Get them from [reactbits.dev](https://reactbits.dev).

**Built with** [Radix UI](https://www.radix-ui.com/) · [Tailwind CSS](https://tailwindcss.com/) · [Framer Motion](https://motion.dev/) · [Lucide](https://lucide.dev/) · [OGL](https://github.com/oframe/ogl) · [TanStack Table](https://tanstack.com/table) · [d3](https://d3js.org/)

## FAQ

**Do I need all the optional peers?**
No. Install only the peers for the subpaths you import. `laper-design/primitives` with `lucide-react` is enough for most forms.

**Does it work with React 18?**
Yes. The package supports React 18 and 19. The charts use `useContext` + `.Provider` for React 18 compatibility.

**Where are `BlurText`, `ShinyText`, `Waves`, `ElectricBorder`, and `PrismaticBurst`?**
They are React Bits components under MIT + Commons Clause. The package cannot redistribute them, so they live only in the playground. Install them from [reactbits.dev](https://reactbits.dev).

**Does it run on Safari?**
Yes. Safari and WebKit get native carets, flat fallbacks for heavy blur and prismatic layers, and squircle fallbacks.

**Can I re-theme it?**
Yes. Call `applyThemeAccent(hex)` from `laper-design/tokens`. It derives WCAG-aware light and dark accents and repaints charts, the caret, and buttons live.

## License

[MIT](./LICENSE) © 2026 Laper / PureFantasyZhao. Third-party code keeps its own license; see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
