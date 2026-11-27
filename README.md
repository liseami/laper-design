<div align="center">

```text
    _                                   _           _
   | |   __ _ _ __   ___ _ __        __| | ___  ___(_) __ _ _ __
   | |  / _` | '_ \ / _ \ '__|____  / _` |/ _ \/ __| |/ _` | '_ \
   | | | (_| | |_) |  __/ | |_____|| (_| |  __/\__ \ | (_| | | | |
   |_|__\__,_| .__/ \___|_|         \__,_|\___||___/_|\__, |_| |_|
             |_|                                      |___/
```

**Tactile Cinema & Editorial Paper Design System for React 18/19 & Tailwind CSS v4**

[![License: MIT](https://img.shields.io/badge/License-MIT-1a4a35.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4.svg)](https://tailwindcss.com/)
[![Radix UI](https://img.shields.io/badge/Primitives-Radix_UI-181716.svg)](https://www.radix-ui.com/)
[![Icons: Lucide](https://img.shields.io/badge/Icons-Lucide-f56565.svg)](https://lucide.dev/)
[![Bun](https://img.shields.io/badge/Workspace-Bun-f9f1e1.svg)](https://bun.sh/)

English · [简体中文](./README.zh-CN.md)

</div>

---

**Laper Design** (`laper-design`) is a standalone, tree-shakeable React design system extracted from a collaborative screenwriting and creative studio environment. Instead of generic glassmorphism and bouncy SaaS defaults, it pairs **warm tactile paper surfaces**, **compressed editorial typography**, **zero-overshoot critically damped physics**, **AI-native streaming traces**, **WebGL2 particle dissolution & dithered Canvas charts**, and a **Zed-inspired global smooth caret** in one cohesive, dependency-clean architecture.

## Why Laper Design?

- **Tactile Cinema & Editorial Paper Aesthetic** — A warm neutral paper ladder (`#f1f0ee → #faf9f8 → #fefdfc` in light mode; `#0a0a09 → #181716 → #1a1918` in dark mode) anchored by **Racing Green** (`#1a4a35` / `#34b374`). Continuous-curvature squircles (`corner-shape: squircle`) with automatic WebKit/Safari graceful fallback, compressed type scale (`10 / 12 / 13 / 14 / 16 / 20px`), and **zero `backdrop-blur` storms** on repeated cards.
- **Skeuomorphic Tactile Primitives** — Craft-grade paper and physical UI components built with pure CSS geometry and SVG precision: `Receipt` family (`ReceiptPaper` with true transparent radial-mask notches, 1px SVG arc, contour `drop-shadow`, and flat/inked/meter `ReceiptBarcode`), `Ticket` & `TicketTool` (three-layer physically etched header & perforated tear line), `Keycap` (4-surface shading derived from a single base color), `WoolRope`, `CardEars`, `ElectricBorder`, `LetterPaper`, `A4PaperContainer`, `A4PaperStack`, and `AvatarGenerator`.
- **AI-Native Interaction Primitives** — First-class building blocks for streaming LLMs and agent UIs: `ThinkingTrace`, `ToolTrace`, `GlideMenu`, `StreamText`, `PixelLoader`, `CodeBlock`, `ShimmerText`, and `GeneratingOverlay`.
- **Zero-Overshoot Motion Engine** — A single source of truth (`DUR`, `EASE`, `EASE_CSS`, `SPRING`, `TRANSITION`, `VARIANTS`, `SCALE`, `CARET`, `DUST`) enforcing **critical damping (`ζ ≥ 1`)** and bezier control points `y ≤ 1`. Fast launch, decisive approach, damped settle — zero bounce.
- **Zed-Inspired Global Caret** — `<GlobalCaretLayer />` (also exported as `<CaretLayer />`) mounts once at the root and renders a 4-corner critically damped spring caret across `<input>`, `<textarea>`, and `contenteditable` editors, with idle rAF shutdown, Safari/WebKit native fallback, and a `data-caret="native"` escape hatch.
- **37-Color Perceptual Honeycomb Spectrum** — Harmonically derived from Racing Green (`H = 153°`) with precomputed HSL values, hue-sorted honeycomb ordering (`laperColorsSortedByHue`), and perceptual Euclidean color-selection utilities.
- **WebGL Effects & Dither Charts** — Compositor and WebGL shaders (`Dust` WebGL2 particle dissolution, `FractalDots` OffscreenCanvas Worker engine, `Aurora`, `Prism`, `PrismaticBurst`, `RainbowAurora`, `RippleWave`, `DotGrid`, `Waves`, `GeneratingOverlay`) plus Canvas dither charts (`AreaChart`, `LineChart`, `BarChart`, `Sparkline`, `PieChart`, `RadarChart`) backed by `dither-kit` (MIT).
- **100% Open-Source & Decoupled** — Zero proprietary icons (`lucide-react` throughout), zero external i18n runtimes (optional `labels` props with crisp English defaults), and 12 tree-shakeable subpath exports.

---

## Installation

```bash
bun add laper-design
# or
npm install laper-design
# or
pnpm add laper-design
```

### Peer Dependencies

`laper-design` supports **React 18 & 19** (`react`, `react-dom`) and **Tailwind CSS v4**. Optional peers are scoped to specific subpaths so core consumers never pay for unused bundles:

| Optional Peer | Required By |
| --- | --- |
| `lucide-react` | Icon-bearing components across `primitives`, `signature`, and `ai` |
| `framer-motion` | `laper-design/motion` consumers, `laper-design/ai`, `laper-design/charts`, `AnimatedList`, `BlurText`, `OrbitImages` |
| `@tanstack/react-table` | `RecordsTable` (`laper-design/signature`) |
| `overlayscrollbars` / `overlayscrollbars-react` | `ScrollArea` / `LaperScrollArea` (`laper-design/primitives`) |
| `react-day-picker` | `Calendar`, `DatePicker` (`laper-design/primitives`) |
| `slot-text` | `TextMorph` (`laper-design/signature`) |
| `ogl` | `Aurora`, `Prism`, `PrismaticBurst`, `RainbowAurora`, `RippleWave` (`laper-design/effects`) |
| `modern-screenshot` | `Dust` particle dissolution (`laper-design/effects`) |
| `d3-scale` / `d3-shape` | `laper-design/charts` |

---

## Quick Start

### 1. Import the Design System Styles

Import `laper-design/styles` once in your application's root CSS or entry file (automatically includes tokens, base utilities, animations, and bundled component CSS):

```css
/* app.css */
@import "tailwindcss";
@import "laper-design/styles";
```

Toggle dark mode by adding or removing `.dark` on `<html>`:

```ts
document.documentElement.classList.toggle("dark");
```

### 2. Mount Global Layers (Optional, Recommended)

Mount `<GlobalCaretLayer />` and `<GlobalTooltipLayer />` once at the root of your application to enable smooth global caret physics and unified tooltip rendering for native `title` attributes:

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

### 3. Compose Tactile & AI-Native Components

```tsx
import { Button, Input } from "laper-design/primitives";
import {
  Keycap,
  ReceiptBarcode,
  ReceiptHeader,
  ReceiptLine,
  ReceiptPaper,
  ReceiptSection,
  ReceiptTear,
} from "laper-design/signature";
import { ThinkingTrace } from "laper-design/ai";

export function StudioPreview() {
  return (
    <div className="bg-window min-h-screen p-8 text-foreground">
      <ReceiptPaper className="mx-auto max-w-sm">
        <ReceiptHeader title="SCENE 042" subtitle="INT. STUDIO — NIGHT" />
        <ReceiptTear />
        <ReceiptSection>
          <ReceiptLine label="Status" value={<Keycap color="#1a4a35">LOCKED</Keycap>} />
          <ReceiptLine label="Take" value="03 / 05" />
          <ReceiptBarcode seed="LPR-042-003" variant="inked" />
        </ReceiptSection>
      </ReceiptPaper>

      <div className="mx-auto mt-6 max-w-sm space-y-3">
        <ThinkingTrace
          streaming
          activeLabel="Evaluating scene pacing"
          text="Tightening dialogue rhythm before the cut..."
        />

        <Input placeholder="Enter scene note (smooth caret active)..." />
        <Button onClick={async () => { /* auto-managed loading state */ }}>
          Commit Revision
        </Button>
      </div>
    </div>
  );
}
```

---

## Subpath Exports

Every layer is published as a clean, tree-shakeable ESM + `.d.ts` subpath export:

| Subpath | Contents |
| --- | --- |
| `laper-design` | Convenience root barrel re-exporting all 10 runtime subpaths with zero export name collisions |
| `laper-design/styles` | Full stylesheet bundle (`styles/tokens.css`, `styles/base.css`, `styles/animations.css`, `styles/components.css` also individually importable) |
| `laper-design/tokens` | `laperColors` (37-color perceptual spectrum), `laperColorsSortedByHue`, `LAPER_ORANGE`, HSL & contrast/picking helpers |
| `laper-design/motion` | `DUR`, `EASE`, `EASE_CSS`, `SPRING`, `TRANSITION`, `VARIANTS`, `SCALE`, `CARET`, `DUST`, `flyInVars` |
| `laper-design/caret` | `GlobalCaretLayer` (`CaretLayer`), `installCaret`, `CARET_ATTR`, `NATIVE_CARET` (Zed-inspired 4-corner spring caret) |
| `laper-design/utils` | `cn`, `emphasize`, `isMacOs`/`isWebKit`/`isSafari`/`RENDER_CAPS`, `isDarkMode`/`subscribeDarkMode`, `isAppVisible`, `createFrameTask`/`useFrameTask` |
| `laper-design/hooks` | `useAsyncSubmit`, `useResizableWidth`, `useScrollEdges`, `useDomSelectionRect` |
| `laper-design/primitives` | Radix-enhanced controls, form inputs, buttons, menus, tooltips, overlays, and shell building blocks |
| `laper-design/signature` | Tactile paper & cinema craft components (`Receipt*`, `Ticket`, `Keycap`, `WoolRope`, `CardEars`, `RecordsTable`, `CommandPalette`, ...) |
| `laper-design/ai` | Agent & streaming UI primitives (`ThinkingTrace`, `ToolTrace`, `GlideMenu`, `StreamText`, `PixelLoader`, `CodeBlock`, `ShimmerText`) |
| `laper-design/effects` | `GeneratingOverlay`, `BlurText`, `LiquidGlass`, `ShinyText`, `DotGrid`, `Waves`, `Aurora`, `Prism`, `PrismaticBurst`, `RainbowAurora`, `RippleWave`, `Dust`, `FractalDots` |
| `laper-design/charts` | Canvas dither chart facades (`AreaChart`, `LineChart`, `BarChart`, `Sparkline`, `PieChart`, `RadarChart`, `ChartTooltip`, `CHART_MOTION`, `useDitherMotion`) |

---

## Design Architecture & Invariants

### Surface Ladder & Brand Anchor

Laper Design separates depth through subtle warm paper steps rather than heavy drop shadows or stacked blurs:

| Semantic Token | Role | Light | Dark |
| --- | --- | --- | --- |
| `--window` | Outer application shell & navigation rail | `#f1f0ee` | `#0a0a09` |
| `--ticket-face` | Sidebar ticket surface | `#faf9f8` | `#181716` |
| `--panel` | Elevated workspace window card (`SoftPanel`) | `#fefdfc` | `#1a1918` |
| `--card` / `--popover` | Cards & floating menus | `#fefdfc` | `#272625` |
| `--foreground` | Primary editorial ink | `#0a0a09` | `#fbfaf9` |
| `--muted-foreground` | Secondary metadata ink | `#72716f` | `#a2a19f` |
| `--primary` | Brand anchor (Racing Green) | `#1a4a35` | `#34b374` |
| `--border` | Standard control border | `#e6e5e3` | `#393837` |
| `--destructive` | Destructive action ink | `#e7000b` | `#ff6467` |

### Compressed Editorial Typography Scale

Dense creative workspaces demand readable precision without oversized SaaS padding. All UI text maps strictly to this compressed scale:

| Token | Value | Role |
| --- | --- | --- |
| `--text-xs` | `10px` (`0.625rem`) | Captions, tags, badges, `kbd`, micro labels |
| `--text-sm` | `12px` (`0.75rem`) | Secondary copy, descriptions, menu items |
| `--text-base` | `13px` (`0.8125rem`) | Body text, buttons, editable inputs, section titles |
| `--text-lg` | `14px` (`0.875rem`) | Subtitles, emphasized headers |
| `--text-xl` | `16px` (`1rem`) | Modal titles, card titles, primary editor headings |
| `--text-2xl` | `20px` (`1.25rem`) | Large section headings |

### Zero-Overshoot Motion Law (`ζ ≥ 1`)

Every motion preset in `laper-design/motion` follows one physical signature: **fast launch, steady mid-travel, decisive approach, damped settle, zero bounce**.

- All springs satisfy critical damping or overdamping: $\zeta = \frac{\text{damping}}{2\sqrt{\text{stiffness} \cdot \text{mass}}} \ge 1$.
- All cubic-bezier curves satisfy $y \le 1$ on every control point.
- CSS curves (`--ease-settle`, `--ease-drawer`, `--ease-entrance`, `--ease-glide`, `--ease-snap`, `--ease-standard`, `--ease-arrive`) mirror JS `EASE` / `EASE_CSS` identically.

### Single Shimmer Primitive

Every ambient loading sweep across the system uses one compositor-thread primitive: `.laper-shimmer-band` (animating `transform: translateX(-100%) → translateX(100%)` on a linear curve).

```tsx
<div className="relative overflow-hidden rounded-lg bg-muted px-3 py-1.5">
  <span className="laper-shimmer-band" aria-hidden="true" />
  <span>Loading...</span>
</div>
```

Tune tint, intensity, or tempo locally via CSS variables (`--shimmer-tint`, `--shimmer-peak`, `--shimmer-duration`) without ever authoring duplicate `@keyframes`.

### Global Caret Escape Hatch

`<GlobalCaretLayer />` attaches automatically to focused text inputs, textareas, and `contenteditable` roots, animating trails only within a 500ms user-intent window. Opt any field or subtree back into the native browser caret at any time:

```tsx
<Input nativeCaret placeholder="Uses native browser caret" />
{/* or on any DOM subtree */}
<div data-caret="native">...</div>
```

---

## Component Catalog

<details>
<summary><strong>Primitives</strong> (<code>laper-design/primitives</code>)</summary>

- **Buttons & Actions**: `Button` (auto-managed Promise loading, `href`/`asChild`/polymorphic link support), `CircleButton`, `IconButton`, `MediaActionButton`, `MediaActionBar`, `MenuRowButton`
- **Forms & Inputs**: `Input` (`forceActive`, `nativeCaret`), `Textarea` (`TextArea`), `Label`, `RadioGroup`, `Select`, `DropdownSelect`, `Toggle` (`LaperToggle`), `OptionRow`, `FormSection`, `FormField`, `TextAreaSection`, `NumberStepper`, `ChipsInput`, `Calendar`, `DatePicker`, `RenameInput`
- **Overlays & Menus**: `DropdownMenu`, `ContextMenu`, `Popover`, `Tooltip` / `Tip` (`default` & `ink` tones), `GlobalTooltipLayer`, `SelectorMenuItem`, `AnchoredBubble`, `Alert`, `AlertModal`, `StandaloneAlertModal`, `Toast`, `ToastContainer`
- **Layout & Shell**: `SoftPanel`, `NavRail` (`NavRailGroup`, `NavRailButton`, `NavRailSlot`), `ResizeHandle`, `AppleCard`, `Card`, `Container`, `Text`, `BaseRowLayout` (`RowHeader`, `RowTitle`, `RowMeta`, `RowContent`, `RowFooter`), `PanelHeader`, `HeaderTitleWithCount`, `Tabs`, `ScrollArea` (`LaperScrollArea`), `RadixScrollArea`, `ScrollEdgeFade`, `AutoScrollEdgeFades`, `Separator`, `Divider`, `SectionTitle`, `SegmentedControl`, `SegmentedPager`
- **Feedback, Hints & Display**: `Avatar`, `Badge`, `Tag`, `TagGroup`, `CountBadge`, `Progress`, `CircularProgress`, `StatusDot`, `StatusIndicator`, `StatusGroup`, `Loading`, `LoadingBlock`, `InlineLoading`, `BeatLoading`, `AnimatedSpinner`, `Skeleton`, `SkeletonLine`, `SkeletonText`, `Pagination`, `KeyboardHint`, `KeyboardKey`, `EmptyState`

</details>

<details>
<summary><strong>Tactile Signature</strong> (<code>laper-design/signature</code>)</summary>

- **Paper & Tickets**: `ReceiptPlate`, `ReceiptPaper`, `ReceiptTear`, `ReceiptHeader`, `ReceiptSpaced`, `ReceiptSection`, `ReceiptCaption`, `ReceiptFaint`, `ReceiptDashes`, `ReceiptDoubleRule`, `ReceiptLine`, `ReceiptTag`, `ReceiptSignature`, `ReceiptSignedStub`, `ReceiptChangelogCard`, `ReceiptBarcode` (`flat`/`inked`/`meter`), `ReceiptFlourish`, `Ticket`, `TicketTool`, `LetterPaper`, `A4PaperContainer`, `A4PaperStack`, `A4BindingRail`
- **Tactile Hardware & Craft**: `Keycap`, `CuteTag`, `WoolRope`, `WoolEyelet`, `CardEars`, `ElectricBorder`, `HoneycombColorPicker`, `AvatarGenerator`, `PortholeSlot`, `TextMorph`, `OrbitImages`
- **Data & Navigation**: `RecordsTable`, `RecordsFilterBar`, `RecordsHighlight`, `RecordsTag`, `RecordsDot`, `GridTable`, `CommandPalette`, `CommandPaletteTrigger`, `HighlightedText`, `TableOfContents`, `useTableOfContentsActiveId`, `AnimatedList`, `AnimatedListItem`, `EntityChip`, `Monogram`, `ValuePill`, `SelectionCapsule`, `SelectionCapsuleButton`, `SelectionCapsuleDivider`

</details>

<details>
<summary><strong>AI-Native Primitives</strong> (<code>laper-design/ai</code>)</summary>

- `ThinkingTrace` (+ `useMeasuredHeight`, `useSmoothStreamText`, `useTraceDisclosure`) — Auto-expanding reasoning accordion with `ShimmerText` header and `StreamText` body
- `ToolTrace` — Collapsible tool execution trace hosted inside `GlideMenu`
- `GlideMenu` & `GlideMenuRow` — Single sliding highlight surface across hovered and keyboard-focused rows
- `StreamText` (+ `useStreamReveal`) — Token-by-token reveal with soft trailing blur and live/blinking caret
- `PixelLoader` (+ `useElapsed`, `formatElapsed`) — Pure CSS micro-loaders (`drive`, `dots`, `orbit`, `equalizer`)
- `CodeBlock` (+ `tokenizeLine`, `useCopyFeedback`) — Token-colored fenced code block with header, line numbers, and copy feedback
- `ShimmerText` — Inline text shimmer primitive for active AI status labels

</details>

<details>
<summary><strong>Visual Effects</strong> (<code>laper-design/effects</code>)</summary>

- **CSS & 2D Canvas**: `GeneratingOverlay` (4-layer CSS generation placeholder), `BlurText`, `LiquidGlass`, `ShinyText`, `HeroDotBackground`, `DotGrid`, `Waves`
- **WebGL (OGL)**: `Aurora`, `Prism`, `PrismaticBurst`, `RainbowAurora`, `RippleWave` (SSR-safe with graceful fallback and `WEBGL_lose_context` cleanup)
- **Particle Dissolution (`Dust`)**: `DustStage`, `Collapse`, `dissolve`, `useDustList`, `dustAway`, `dustAwayId`, `dustAwayIds`, `prepareDust`, `dustSupported`, `dustBatch`
- **Newton Fractal Dot Matrix (`FractalDots`)**: `FractalDots`, `createFractalDotsEngine` (inline Blob Worker + `OffscreenCanvas` transfer with automatic main-thread fallback)

</details>

<details>
<summary><strong>Dither Charts</strong> (<code>laper-design/charts</code>)</summary>

- **Cartesian**: `AreaChart`, `LineChart`, `BarChart`, `Sparkline`, `Area`, `Line`, `Bar`, `Dot`, `ActiveDot`, `Grid`, `XAxis`, `YAxis`, `Legend`, `ChartTooltip`
- **Polar**: `PieChart`, `RadarChart`, `Pie`, `Radar`, `RadarFrame`
- **Motion & Palette**: `CHART_MOTION`, `useDitherMotion`, `PALETTE`, `COLOR_NAMES`, `isDitherColor`, `seedOfColor`, `clearPaletteCache`, `rgb` (reads `--laper-dither-*` RGB channel tokens)

</details>

---

## Local Development

```bash
# Install dependencies
bun install

# Build the library package (generates dist/ declarations & styles for the playground)
bun run build:pkg

# Launch the interactive playground
bun run dev

# Type-check, lint, test, and build all workspaces
bun run typecheck
bun run lint
bun run test
bun run build
```

See [CONTRIBUTING.md](./CONTRIBUTING.md) for architecture guidelines, design invariants, and the PR checklist. AI-native contributors should also read [AGENTS.md](./AGENTS.md).

---

## Acknowledgments & Third-Party Attributions

- [Radix UI](https://www.radix-ui.com/) — Accessible headless primitives
- [Tailwind CSS v4](https://tailwindcss.com/) — CSS-first `@theme` token architecture
- [Lucide](https://lucide.dev/) — Open-source icon family used throughout (zero proprietary icons)
- [Framer Motion](https://www.framer.com/motion/) — Spring and layout choreography
- [Zed](https://zed.dev/) & [vscode-neovide-cursor](https://github.com/drcika/vscode-neovide-cursor) (MIT) — 4-corner critically damped spring caret physics
- [Boring-Software-Inc/dither-kit](https://github.com/Boring-Software-Inc/dither-kit) (MIT, pinned commit `5ac0029b2fa793ba8312084b4baf85830dff88f4`, see [VENDOR.md](./packages/laper-design/src/charts/dither-kit/VENDOR.md)) — Canvas dither chart engine
- [TanStack Table](https://tanstack.com/table) — Headless table mechanics
- [OGL](https://github.com/oframe/ogl) — Lightweight WebGL effects

---

## License

[MIT](./LICENSE) © 2026 Laper / PureFantasyZhao
