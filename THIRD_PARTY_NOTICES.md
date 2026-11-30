# Third-Party Notices

Laper Design is MIT-licensed. This file lists every piece of third-party code or algorithm in this repository.
It also states where that code lives and whether the `laper-design` npm package ships it.

## Shipped in the `laper-design` npm package

| Component | Upstream | Author | License | Location |
| --- | --- | --- | --- | --- |
| Dither chart engine (`AreaChart`, `LineChart`, `BarChart`, `Sparkline`, `PieChart`, `RadarChart`) | [dither-kit](https://github.com/Boring-Software-Inc/dither-kit) @ `5ac0029` · [docs](https://tripwire.sh/dither-kit) | Boring Software Inc. | MIT (upstream `package.json`) | `packages/laper-design/src/charts/dither-kit/` · see [VENDOR.md](./packages/laper-design/src/charts/dither-kit/VENDOR.md) |
| Global caret spring physics | [vscode-neovide-cursor](https://github.com/LengineerC/vscode-neovide-cursor), via Zed [`cursor_animation.rs`](https://github.com/zed-industries/zed/blob/main/crates/editor/src/cursor_animation.rs) | LengineerC (`Copyright (c) 2025 LengineerC`) | MIT (Zed's `editor` crate itself is GPL-3.0-or-later; see note) | `packages/laper-design/src/caret/physics.ts` |
| 2D simplex noise in `Aurora` shader | [webgl-noise](https://github.com/ashima/webgl-noise) | Ian McEwan, Ashima Arts | MIT | `packages/laper-design/src/effects/Aurora.tsx` |

Every vendored file carries a `[SOURCE]` line in its header comment.

> **Caret note.** Zed credits its cursor physics to vscode-neovide-cursor (MIT). `caret/physics.ts` must contain only that MIT-licensed spring model, never GPL-only code from Zed's `editor` crate.

## Playground-only (never shipped in the npm package)

| Demo | Upstream | Author | License | Location |
| --- | --- | --- | --- | --- |
| `BlurText` | [React Bits · Blur Text](https://reactbits.dev/text-animations/blur-text) | David Haz | MIT + Commons Clause | `apps/playground/src/vendor/react-bits/` |
| `ShinyText` | [React Bits · Shiny Text](https://reactbits.dev/text-animations/shiny-text) | David Haz | MIT + Commons Clause | same |
| `Waves` | [React Bits · Waves](https://reactbits.dev/backgrounds/waves) | David Haz | MIT + Commons Clause | same |
| `ElectricBorder` | [React Bits · Electric Border](https://reactbits.dev/animations/electric-border) | David Haz | MIT + Commons Clause | same |
| `PrismaticBurst` | [React Bits · Prismatic Burst](https://reactbits.dev/backgrounds/prismatic-burst) | David Haz | MIT + Commons Clause | same |

React Bits uses the **MIT + Commons Clause License Condition v1.0** (`Copyright (c) 2026 David Haz`).
The Commons Clause forbids redistributing the components themselves, alone, in a bundle, or as a ported version.
Thus `laper-design` never imports or re-exports these files.
To use these effects in your app, install them from [reactbits.dev](https://reactbits.dev) under its terms.
See [`apps/playground/src/vendor/react-bits/NOTICE.md`](./apps/playground/src/vendor/react-bits/NOTICE.md).

## Runtime dependencies

Radix UI, Framer Motion, Lucide, TanStack Table, OGL, d3-scale, d3-shape, OverlayScrollbars, react-day-picker, slot-text, and modern-screenshot are installed from npm under their own licenses. This repository does not copy their source code.
