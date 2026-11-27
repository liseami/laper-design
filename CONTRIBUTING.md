# Contributing to Laper Design

Thank you for your interest in contributing to **Laper Design**! This document outlines how to set up your development environment, the design invariants every contribution must respect, and how to submit high-craft pull requests.

## Prerequisites

- **Bun** `>= 1.3.0` (primary package manager and workspace runner)
- **Git**

## Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/liseami/laper-design.git
cd laper-design

# 2. Install workspace dependencies
bun install

# 3. Build the library package first (generates dist/ declarations for the playground)
bun run build:pkg

# 4. Start the interactive playground
bun run dev
```

### Common Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Start the interactive showcase playground (`apps/playground`) |
| `bun run build` | Build both the library package and the playground |
| `bun run build:pkg` | Build `packages/laper-design` (ESM + TypeScript declarations) |
| `bun run build:docs` | Build the static playground/documentation site |
| `bun run typecheck` | Run TypeScript type checking across all workspaces |
| `bun run lint` | Run ESLint across all workspaces |
| `bun run test` | Run unit tests |

## Workspace Layout

```text
laper-design/
├── packages/
│   └── laper-design/          # Publishable npm library (`laper-design`)
│       └── src/
│           ├── styles/        # Tailwind v4 @theme tokens, light/dark surfaces, animations
│           ├── tokens/        # 37-color perceptual spectrum & HSL/honeycomb utilities
│           ├── motion/        # Unified physics & easing tokens (zero-overshoot)
│           ├── caret/         # Zed-inspired 4-corner spring caret engine
│           ├── utils/         # cn(), emphasize(), frameLoop
│           ├── hooks/         # Pure UI hooks (useAsyncSubmit, useResizableWidth, ...)
│           ├── primitives/    # Radix-based core UI & shell primitives
│           ├── signature/     # Tactile paper & skeuomorphic primitives (Receipt, Ticket, Keycap, ...)
│           ├── ai/            # AI-native traces & streaming primitives
│           ├── effects/       # Compositor & WebGL/Canvas visual effects
│           └── charts/        # Canvas dither charts (cartesian & polar)
└── apps/
    └── playground/            # Interactive component & token showcase
```

## Design System Invariants (Non-Negotiable)

Every component, style rule, and animation in `laper-design` adheres to six strict engineering laws:

### 1. Zero-Overshoot Motion (`ζ ≥ 1`)
- All springs must be critically damped or overdamped: $\zeta = \frac{\text{damping}}{2\sqrt{\text{stiffness} \cdot \text{mass}}} \ge 1$.
- All cubic-bezier control points must satisfy $y \le 1$.
- Always import durations, curves, springs, and variants from `laper-design/motion` (or CSS `var(--ease-*)` tokens) instead of writing magic numbers.
- Continuous pointer/drag-follow springs are the sole documented exception and must include an inline comment stating the reason.

### 2. One Shimmer Primitive Only
- All ambient loading shimmers must use `.laper-shimmer-band` (compositor-thread `transform: translateX(...)`).
- Never define duplicate shimmer `@keyframes` or inject inline `<style>` tags inside components.
- The shimmer span has no `border-radius`; the host element owns `position: relative`, `overflow: hidden`, and its own radius.
- Customize tint, peak opacity, or speed via CSS variables (`--shimmer-tint`, `--shimmer-peak`, `--shimmer-duration`).

### 3. Semantic Tokens & Compressed Typography
- Use semantic CSS custom properties (`--background`, `--panel`, `--ticket-face`, `--window`, `--foreground`, `--muted-foreground`, `--primary`, `--border`, `--hairline`) with full light and `.dark` parity. Never hardcode arbitrary hex colors in component classes.
- Respect the compressed editorial type ladder: `xs` (10px), `sm` (12px), `base` (13px), `lg` (14px), `xl` (16px), `2xl` (20px).
- Never use heavy `backdrop-blur` stacks on repeated list or grid cards.

### 4. Decoupled & Zero Business Logic
- Components must never depend on app-specific routers, API clients, state stores, or i18n runtimes (such as `react-i18next`).
- Any user-facing strings (e.g., copy button text, empty states, pagination aria labels) must be exposed via an optional `labels` prop with crisp English defaults.

### 5. Clean Subpath Boundaries & Fast Refresh
- Export every new module through its appropriate subpath barrel (`primitives`, `signature`, `ai`, `effects`, `charts`, etc.) as well as the root barrel where applicable.
- Keep React Fast Refresh boundaries clean: place pure variant maps or style constants in sibling `*-styles.ts` / `*-variants.ts` modules rather than mixing non-component exports inside heavy component files.
- Ensure squircle geometry degrades cleanly on Safari/WebKit via `@supports not (corner-shape: squircle)`.

### 6. Fractal Documentation Isomorphism (GEB)
- Every source file carries an L3 header comment (`[INPUT]`, `[OUTPUT]`, `[POS]`, `[PROTOCOL]`).
- Adding, removing, or changing a module's public surface requires updating its local `AGENTS.md` (L2) and, for architectural changes, the root `AGENTS.md` (L1).

## Adding a New Component

1. **Choose the right layer**:
   - `primitives/` — Foundational accessible controls, overlays, and shell building blocks.
   - `signature/` — Distinct tactile paper, cinema, and editorial craft components.
   - `ai/` — Streaming, reasoning, tool execution, and agent interaction primitives.
   - `effects/` — Decorative shaders, overlays, and typography animations.
   - `charts/` — Data visualization facades.
2. **Implement cleanly**:
   - Support `className` merging via `cn(...)` and forward refs cleanly (React 19 `ref` prop).
   - Provide full TypeScript prop interfaces and exported types.
   - Verify both light mode and `.dark` mode, plus keyboard navigation and focus states.
3. **Add a Playground demo**:
   - Register an interactive preview in `apps/playground` demonstrating key states and variants.
4. **Update exports & documentation**:
   - Export from the subpath barrel (`src/<layer>/index.ts`) and root `src/index.ts`.
   - Update L3 header, module `AGENTS.md`, and `README.md` / `README.zh-CN.md` if adding a top-level component.

## Commit Style

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<scope>): <concise summary>
```

Common types: `feat`, `fix`, `refactor`, `perf`, `docs`, `test`, `style`, `chore`.

Examples:
- `feat(signature): add barcode density prop to ReceiptBarcode`
- `fix(caret): clamp clip rect inside nested overflow-hidden containers`
- `docs(readme): document subpath optional peer dependencies`

## Pull Request Checklist

Before opening a pull request, verify:

- [ ] `bun run typecheck` passes with zero errors
- [ ] `bun run lint` passes with zero warnings/errors
- [ ] `bun run test` passes
- [ ] `bun run build` succeeds for both `laper-design` and `apps/playground`
- [ ] Both Light and Dark modes are visually verified in the playground
- [ ] All motion parameters come from `laper-design/motion` and obey `ζ ≥ 1`
- [ ] No hardcoded business logic, internal URLs, or external i18n runtime dependencies
- [ ] Relevant `AGENTS.md` / L3 headers and README tables are up to date
