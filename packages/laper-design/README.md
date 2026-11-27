# laper-design

Tactile cinema & editorial paper UI framework for React, Radix UI, Framer Motion, and Tailwind CSS v4.

[![License: MIT](https://img.shields.io/badge/License-MIT-1a4a35.svg)](https://github.com/liseami/laper-design/blob/main/LICENSE)

## Install

```bash
bun add laper-design framer-motion lucide-react
# or
npm install laper-design framer-motion lucide-react
```

## Quick Start (Tailwind CSS v4)

```css
/* app/index.css */
@import "tailwindcss";
@import "laper-design/styles";
```

```tsx
import { GlobalCaretLayer } from 'laper-design/caret';
import { Button, TooltipProvider, GlobalTooltipLayer } from 'laper-design/primitives';
import { ReceiptPaper, ReceiptHeader, ReceiptBarcode } from 'laper-design/signature';
import { ThinkingTrace, ToolTrace, StreamText } from 'laper-design/ai';

export function App() {
  return (
    <TooltipProvider>
      <GlobalCaretLayer />
      <GlobalTooltipLayer />
      <Button variant="primary">Create Scene</Button>
    </TooltipProvider>
  );
}
```

## Tree-Shakeable Subpath Exports

| Subpath | Contents |
|---|---|
| `laper-design` | Full root barrel |
| `laper-design/styles` | Tailwind v4 `@theme` tokens, light/dark warm-paper ladder, squircles, shimmer, stagger & component CSS |
| `laper-design/tokens` | 37-color Racing Green harmonic spectrum, honeycomb hue sort, smart contrast & FNV-1a seeds |
| `laper-design/motion` | Critically-damped springs (`ζ >= 1`), zero-overshoot beziers, `VARIANTS`, `CARET`, `DUST` |
| `laper-design/caret` | Zed-inspired global 4-corner spring caret (`GlobalCaretLayer`, `data-caret="native"` opt-out) |
| `laper-design/utils` | `cn`, `emphasize`, SSR-safe `platform`/`RENDER_CAPS`, `darkMode`, `appVisibility`, `frameLoop` |
| `laper-design/hooks` | `useAsyncSubmit`, `useResizableWidth`, `useScrollEdges`, `useDomSelectionRect` |
| `laper-design/primitives` | Radix-backed inputs, selects, menus, buttons, `Toggle`, `OptionRow`, `Alert`, `Toast`, `NavRail`, `SoftPanel`, `EmptyState` |
| `laper-design/signature` | `Receipt*`, `Ticket`, `Keycap`, `CardEars`, `WoolRope`, `LetterPaper`, `A4PaperContainer`, `HoneycombColorPicker`, `EntityChip`, `AvatarGenerator`, `CommandPalette`, `RecordsTable`, `SelectionCapsule` |
| `laper-design/ai` | `ThinkingTrace`, `ToolTrace`, `GlideMenu`, `StreamText`, `PixelLoader`, `CodeBlock`, `ShimmerText` |
| `laper-design/effects` | `GeneratingOverlay`, `BlurText`, `LiquidGlass`, `ShinyText`, `Waves`, `DotGrid`, `Aurora`, `Prism`, `PrismaticBurst`, `RainbowAurora`, `RippleWave`, `Dust`, `FractalDots` |
| `laper-design/charts` | Canvas-rendered `dither-kit` `AreaChart`, `LineChart`, `BarChart`, `Sparkline`, `PieChart`, `RadarChart` |

## Documentation & Source

Full documentation, interactive playground, changelog, and contributing guide live on GitHub:
[https://github.com/liseami/laper-design](https://github.com/liseami/laper-design)

## License

MIT © 2026 Laper / PureFantasyZhao — see [LICENSE](https://github.com/liseami/laper-design/blob/main/LICENSE).
