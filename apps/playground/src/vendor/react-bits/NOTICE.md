# vendor/react-bits/

> L2 | Parent: [`/AGENTS.md`](../../../../../AGENTS.md)

The playground uses this folder for local demos only.
The `laper-design` npm package does not include this folder.

## Source

- Upstream: [React Bits](https://reactbits.dev) · [DavidHDev/react-bits](https://github.com/DavidHDev/react-bits)
- Author: David Haz
- License: **MIT + Commons Clause License Condition v1.0**
- Copyright: `Copyright (c) 2026 David Haz`

The Commons Clause forbids selling or redistributing the components themselves,
alone, in a bundle, or as a ported version.
Thus `packages/laper-design` must never import or re-export a file from this folder.

## Member list

| File | Upstream component | Local changes |
| --- | --- | --- |
| `BlurText.tsx` | [Blur Text](https://reactbits.dev/text-animations/blur-text) | Strips heavy blur on WebKit via `RENDER_CAPS` |
| `ShinyText.tsx` | [Shiny Text](https://reactbits.dev/text-animations/shiny-text) | Typed props, theme-token colors |
| `Waves.tsx` | [Waves](https://reactbits.dev/backgrounds/waves) | Self-contained Perlin noise, `memo` |
| `ElectricBorder.tsx` | [Electric Border](https://reactbits.dev/animations/electric-border) | Sleeps when the app is hidden; CSS fallback on WebKit |
| `PrismaticBurst/` | [Prismatic Burst](https://reactbits.dev/backgrounds/prismatic-burst) | `createFrameTask` loop, split shaders and utils |
| `index.ts` | — | Barrel for playground sections |

[PROTOCOL]: Update this header on change, then check AGENTS.md
