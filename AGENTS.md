# Laper Design - Tactile Cinema & Editorial Paper Design System

> **L1 Architecture Constitution** · Bun Workspace Monorepo · React 18/19 + TypeScript + Tailwind CSS v4 + Radix UI + Lucide + Framer Motion · Read local L2 `AGENTS.md` before modifying any module.

---

## Essence

**`laper-design`** is a standalone, business-agnostic, tree-shakeable UI design system. Every visual surface, motion curve, and interaction primitive derives from four non-negotiable roots:

1. **Warm Paper Surface Ladder & Racing Green Anchor** — Light (`#f1f0ee → #faf9f8 → #fefdfc`) and Dark (`#0a0a09 → #181716 → #1a1918`) semantic CSS custom properties in `styles/`, paired with compressed editorial typography (`xs=10 / sm=12 / base=13 / lg=14 / xl=16 / 2xl=20px`) and continuous-curvature squircles (`corner-shape: squircle` + `@supports not` WebKit fallback).
2. **Zero-Overshoot Critical Damping (`ζ ≥ 1`)** — `motion/` is the single source of truth for durations, curves, springs, and variants. Every spring satisfies $\zeta = \frac{\text{damping}}{2\sqrt{\text{stiffness} \cdot \text{mass}}} \ge 1$; every bezier control point satisfies $y \le 1$. Continuous pointer/drag-follow springs are the sole documented exception.
3. **Compositor-Only Single Shimmer** — Ambient loading sweeps use `.laper-shimmer-band` (`transform: translateX` on linear timing). Hosts own `position: relative`, `overflow: hidden`, and `border-radius`. Local overrides pass through `--shimmer-tint`, `--shimmer-peak`, and `--shimmer-duration`. Never create duplicate shimmer `@keyframes` or inline `<style>` tags.
4. **Pure UI Boundary** — Zero app routing, API clients, state stores, proprietary brand assets, proprietary icon packs (`lucide-react` only), or external i18n runtimes (`react-i18next` is forbidden). User-facing strings expose optional `labels` props with crisp English defaults.

---

## Directory Map

```text
<directory>
packages/laper-design/  - Publishable npm library (`laper-design`) with 12 tree-shakeable subpath exports
  src/styles/           - Tailwind v4 @theme tokens, light/dark surface ladder, squircles, .laper-shimmer-band, menu/tooltip motion, stagger CSS
  src/tokens/           - 37-color perceptual honeycomb spectrum (laperColors, laperColorsSortedByHue, LAPER_ORANGE) & 11 color utilities
  src/motion/           - Single motion truth (DUR, EASE, EASE_CSS, SPRING, TRANSITION, VARIANTS, SCALE, CARET, DUST) & flyInVars
  src/caret/            - Zed-inspired 4-corner critically damped spring global caret (GlobalCaretLayer/CaretLayer, installCaret, data-caret="native")
  src/utils/            - Pure UI utilities (cn, emphasize, platform/RENDER_CAPS, appVisibility, darkMode, createFrameTask/useFrameTask)
  src/hooks/            - Pure UI hooks (useAsyncSubmit, useResizableWidth, useScrollEdges, useDomSelectionRect)
  src/primitives/       - Radix-enhanced forms, buttons, menus, tooltips, overlays, and shell building blocks
  src/signature/        - Tactile paper & cinema craft primitives (Receipt*, Ticket, Keycap, WoolRope, CardEars, AvatarGenerator, RecordsTable, CommandPalette, ...)
  src/ai/               - AI-native streaming & agent UI primitives (ThinkingTrace, ToolTrace, GlideMenu, StreamText, PixelLoader, CodeBlock, ShimmerText)
  src/effects/          - Compositor, 2D Canvas, OGL WebGL shaders, Dust WebGL2 particle dissolution, and FractalDots OffscreenCanvas Blob Worker engine
  src/charts/           - Canvas dither chart facades (cartesian & polar, ChartTooltip) wrapping vendored dither-kit (MIT, see charts/dither-kit/VENDOR.md)
  src/__tests__/        - Bun unit test suites for tokens, motion invariants, utils, and caret physics
apps/playground/        - Standalone Vite + React 19 interactive showcase & visual verification workspace
  src/vendor/react-bits/ - Playground-only React Bits demos (MIT + Commons Clause); never imported by packages/
  src/credits.ts        - SourceCredit registry rendered by Specimen `credits`
.github/                - CI workflow (`workflows/ci.yml`), issue forms (`ISSUE_TEMPLATE/`), PR template, and README assets (`assets/logo.svg`, `assets/screenshots/*.webp`)
THIRD_PARTY_NOTICES.md  - Every third-party source, author, license, and whether npm ships it
</directory>
```

---

## Subpath Export Contract

| Subpath | Source Directory / File | Optional Peer Dependencies |
| --- | --- | --- |
| `laper-design` | `packages/laper-design/src/index.ts` | — |
| `laper-design/styles` | `packages/laper-design/src/styles/index.css` (+ `tokens.css`, `base.css`, `animations.css`, `components.css`) | Tailwind CSS v4 |
| `laper-design/tokens` | `packages/laper-design/src/tokens/index.ts` | — |
| `laper-design/motion` | `packages/laper-design/src/motion/index.ts` | `framer-motion` |
| `laper-design/caret` | `packages/laper-design/src/caret/index.ts` | — |
| `laper-design/utils` | `packages/laper-design/src/utils/index.ts` | — |
| `laper-design/hooks` | `packages/laper-design/src/hooks/index.ts` | — |
| `laper-design/primitives` | `packages/laper-design/src/primitives/index.ts` | `lucide-react`, `overlayscrollbars*` (`ScrollArea`/`LaperScrollArea`), `react-day-picker` (`Calendar`/`DatePicker`) |
| `laper-design/signature` | `packages/laper-design/src/signature/index.ts` | `lucide-react`, `framer-motion`, `@tanstack/react-table` (`RecordsTable`), `slot-text` (`TextMorph`) |
| `laper-design/ai` | `packages/laper-design/src/ai/index.ts` | `lucide-react`, `framer-motion` |
| `laper-design/effects` | `packages/laper-design/src/effects/index.ts` | `framer-motion`, `ogl`, `modern-screenshot` (`Dust`) |
| `laper-design/charts` | `packages/laper-design/src/charts/index.ts` | `framer-motion`, `d3-scale`, `d3-shape` |

---

## Architectural Invariants

1. **CSS / JS Motion Parity** — CSS `@theme` curves (`--ease-settle`, `--ease-drawer`, `--ease-entrance`, `--ease-glide`, `--ease-snap`, `--ease-standard`, `--ease-arrive`) mirror `motion/motion.ts` values verbatim. Updating one side requires updating the other.
2. **Root-Barrel Collision Discipline** — Every subpath re-exported by `src/index.ts` must avoid symbol collisions: `primitives` exports Radix `Tooltip` + `RadixScrollArea` alongside `ScrollArea`/`LaperScrollArea` and `Toggle`/`LaperToggle`; `charts` exports `ChartTooltip` (keeping `Tooltip` internal to `dither-kit`).
3. **Unified Menu & Tooltip Skins** — `DropdownMenu`, `ContextMenu`, `Select`, and `Popover` share a single surface and animation primitive (`.laper-menu-motion` / `.laper-submenu-motion`). `TooltipContent` and `GlobalTooltipLayer` share the same geometry, arrow paths, and `.laper-tooltip-motion` scale curve. `ink` tone belongs strictly to `NavRail`.
4. **No `backdrop-blur` Storms** — Never apply `backdrop-filter: blur(...)` to repeated cards, list rows, or grid items. Reserve glass surfaces strictly for explicit `LiquidGlass` overlays.
5. **No Checkbox Visuals in Selection Rows** — Option selection lists use `OptionRow` (dot selection grammar), not raw checkboxes.
6. **Single Fast Refresh Boundary** — Component `.tsx` files export components only. Move pure class maps, variant dictionaries, and style constants into sibling `*-styles.ts` / `*-variants.ts` files.
7. **Global Caret & FrameLoop Discipline** — Mount `GlobalCaretLayer` once at the application root. Safari/WebKit short-circuits to native hardware carets; `data-caret="native"` and `nativeCaret` opt individual inputs out cleanly. Canvas/WebGL loops use `createFrameTask` (`utils/frameLoop.ts`) so hidden or idle surfaces sleep with zero rAF burn.
8. **Zero Private Artifacts & Third-Party Attribution** — Never embed internal domains, private CDN URLs, product backend contracts, or proprietary brand/icon assets. Every vendored or adapted file carries a `[SOURCE]` header line and a row in `THIRD_PARTY_NOTICES.md` (`charts/dither-kit/VENDOR.md` for `Boring-Software-Inc/dither-kit`; `caret/physics.ts` for `LengineerC/vscode-neovide-cursor`; `effects/Aurora.tsx` for `ashima/webgl-noise`). Only MIT-compatible code ships in `packages/laper-design`. Code under non-redistributable terms (React Bits: MIT + Commons Clause) or GPL stays out of the package; React Bits demos live in `apps/playground/src/vendor/react-bits/`.

---

## Verification Commands

```bash
bun install          # Install all workspace dependencies
bun run build:pkg    # Build publishable package first (generates dist/ declarations & CSS)
bun run typecheck    # TypeScript check across package + playground
bun run lint         # ESLint flat config verification (--max-warnings=0)
bun run test         # Bun unit test suites
bun run build        # Full build: publishable package + playground bundle
```

---

## Fractal Documentation Protocol (GEB)

| Layer | Location | Responsibility | Update Trigger |
| --- | --- | --- | --- |
| **L1** | `AGENTS.md` (this file) | Project constitution · workspace map · architectural invariants | Top-level module or export architecture change |
| **L2** | `{module}/AGENTS.md` | Local map · complete member list · local invariants | File added, removed, renamed, or public API changed |
| **L3** | Source file header | `[INPUT]` / `[OUTPUT]` / `[POS]` / `[PROTOCOL]` contract | Dependency, export, or responsibility change |

Workflow: modify code → update L3 header → check local L2 `AGENTS.md` → check this L1 `AGENTS.md`. Document current architecture only; never write changelog prose inside `AGENTS.md` or L3 headers.

---

[PROTOCOL]: Update this header on change, then check AGENTS.md
