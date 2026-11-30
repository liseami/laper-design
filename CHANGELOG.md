# Changelog

All notable changes to `laper-design` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Removed

- **BREAKING**: `BlurText`, `ShinyText`, `Waves`, `PrismaticBurst` (+ its shader and color helper exports), `Prism`, `RainbowAurora` from `laper-design/effects`, and `ElectricBorder`, `OrbitImages` from `laper-design/signature`. They were adapted from React Bits, whose MIT + Commons Clause license forbids redistribution in a bundle. Install them from [reactbits.dev](https://reactbits.dev) instead.
- **BREAKING**: `GeneratingOverlay` and `GENERATING_FALLBACK_COLOR` from `laper-design/effects`.

### Changed

- `Button variant="prismatic"` renders a pure-CSS gradient surface. It no longer mounts a WebGL burst layer.
- Caret attribution now credits `LengineerC/vscode-neovide-cursor` (MIT) directly.

### Added

- `THIRD_PARTY_NOTICES.md` with every third-party source, author, and license.
- `[SOURCE]` attribution lines in every vendored file header (`charts/dither-kit/*`, `caret/physics.ts`, `effects/Aurora.tsx`).
- Playground: source credit lines on specimens; React Bits demos isolated in `apps/playground/src/vendor/react-bits/`.
- README screenshots, tech stack table, and architecture diagram.

## [0.1.0] - Initial Public Release

Initial standalone open-source extraction of Laper Design as a tree-shakeable React 18/19 + Tailwind CSS v4 component and token library with 12 subpath exports, zero proprietary icons (`lucide-react` throughout), and zero external i18n runtime dependencies.

### Added

- **Styles & Semantic Tokens (`laper-design/styles`)**:
  - Modular CSS entrypoints (`index.css`, `tokens.css`, `base.css`, `animations.css`, plus auto-bundled `components.css`).
  - Light & dark warm paper surface ladder (`--window`, `--ticket-face`, `--panel`, `--background`, `--card`, `--popover`, `--hover`, `--sidebar-selected`, `--hairline`) anchored by Racing Green (`#1a4a35` light / `#34b374` dark).
  - Compressed editorial typography ladder (`xs=10px`, `sm=12px`, `base=13px`, `lg=14px`, `xl=16px`, `2xl=20px`).
  - Continuous-curvature squircle corners (`corner-shape: squircle`) with automatic `@supports not` fallback for Safari/WebKit.
  - Single compositor-thread shimmer primitive (`.laper-shimmer-band`) governed by `--shimmer-tint`, `--shimmer-peak`, and `--shimmer-duration`.
  - Synchronized CSS motion tokens (`--ease-settle`, `--ease-drawer`, `--ease-entrance`, `--ease-glide`, `--ease-snap`, `--ease-standard`, `--ease-arrive`), `.laper-menu-motion` / `.laper-tooltip-motion`, Houdini `electric-rotate`, and `.stagger-item` choreography.
- **Color Spectrum (`laper-design/tokens`)**:
  - 37-color perceptual spectrum (`laperColors`) derived from Racing Green (`H=153°`) with precomputed HSL values, hue-sorted honeycomb sequence (`laperColorsSortedByHue`), `LAPER_ORANGE`, and 11 color utilities.
- **Motion Engine (`laper-design/motion`)**:
  - Unified zero-overshoot motion tokens (`DUR`, `EASE`, `EASE_CSS`, `SPRING`, `TRANSITION`, `VARIANTS`, `SCALE`, `CARET`, `DUST`) enforcing critical damping (`ζ >= 1`) and bezier control points `y <= 1`, plus `flyInVars`.
- **Global Caret System (`laper-design/caret`)**:
  - Zed-inspired 4-corner critically damped spring caret (`GlobalCaretLayer` / `CaretLayer`, `installCaret`, `CARET_ATTR`, `NATIVE_CARET`) covering `<input>`, `<textarea>`, and `contenteditable` with `data-caret="native"` escape hatch and Safari/WebKit native fallback (MIT physics attribution to Zed & `vscode-neovide-cursor`).
- **Utilities & Pure UI Hooks (`laper-design/utils`, `laper-design/hooks`)**:
  - `cn`, `emphasize`, platform & capability detectors (`isMacOs`, `isWindows`, `isMobile`, `isWebKit`, `isSafari`, `isIOSWebKit`, `RENDER_CAPS`, `getModifierKey*`), `isAppVisible`/`subscribeAppVisibility`, `isDarkMode`/`subscribeDarkMode`, `createFrameTask`/`useFrameTask`.
  - `useAsyncSubmit`, `useResizableWidth`, `useScrollEdges`, `useDomSelectionRect`.
- **Accessible Primitives (`laper-design/primitives`)**:
  - Radix-based enhanced form, button, overlay, feedback, and shell primitives: `Avatar`, `Badge`, `Card`, `Separator`, `Divider`, `Label`, `Input`, `Textarea`/`TextArea`, `Progress`, `CircularProgress`, `RadioGroup`, `RadixScrollArea`, `Tabs`, `Tooltip`/`Tip`, `Popover`, `DropdownMenu`, `DropdownSelect`, `ContextMenu`, `Select`, `SelectorMenuItem`, `Button` (+ effects), `CircleButton`, `IconButton`, `MediaActionButton`/`MediaActionBar`, `MenuRowButton`, `Toggle`/`LaperToggle`, `OptionRow`, `SectionTitle`, `StatusDot`, `StatusIndicator`/`StatusGroup`, `Tag`/`TagGroup`, `CountBadge`, `Container`, `Text`, `BaseRowLayout`, `FormSection`/`FormField`, `TextAreaSection`, `NumberStepper`, `ChipsInput`, `Calendar`, `DatePicker`, `RenameInput`, `Loading*`, `AnimatedSpinner`, `Skeleton*`, `Pagination`, `SegmentedControl`, `SegmentedPager`, `PanelHeader`, `Alert`/`AlertModal`/`StandaloneAlertModal`, `Toast`/`ToastContainer`, `ScrollArea`/`LaperScrollArea`, `ScrollEdgeFade`/`AutoScrollEdgeFades`, `GlobalTooltipLayer`, `SoftPanel`, `ResizeHandle`, `NavRail`, `AppleCard`, `AnchoredBubble`, `KeyboardHint`, `KeyboardKey`, `EmptyState`.
- **Tactile Signature Components (`laper-design/signature`)**:
  - `Receipt` family (`ReceiptPlate`, `ReceiptPaper`, `ReceiptTear`, `ReceiptHeader`, `ReceiptSpaced`, `ReceiptSection`, `ReceiptCaption`, `ReceiptFaint`, `ReceiptDashes`, `ReceiptDoubleRule`, `ReceiptLine`, `ReceiptTag`, `ReceiptSignature`, `ReceiptSignedStub`, `ReceiptChangelogCard`, `ReceiptBarcode`, `ReceiptFlourish`), `Ticket` & `TicketTool`, `Keycap`, `CuteTag`, `CardEars`, `WoolRope` & `WoolEyelet`, `ElectricBorder`, `LetterPaper`, `A4PaperContainer`, `A4PaperStack` & `A4BindingRail`, `HoneycombColorPicker`, `EntityChip` & `Monogram`, `AvatarGenerator` & `PortholeSlot`, `ValuePill`, `CommandPalette`, `TableOfContents`, `AnimatedList`, `RecordsTable` (+ filter/highlight/grid sub-primitives), `SelectionCapsule`, `TextMorph`, `OrbitImages`.
- **AI-Native Interaction Primitives (`laper-design/ai`)**:
  - `ThinkingTrace` (+ disclosure/measurement/smoothing hooks), `ToolTrace`, `GlideMenu` & `GlideMenuRow`, `StreamText` (+ `useStreamReveal`), `PixelLoader` (+ `useElapsed`/`formatElapsed`), `CodeBlock` (+ `tokenizeLine`/`useCopyFeedback`), `ShimmerText`.
- **Visual Effects & Dither Charts (`laper-design/effects`, `laper-design/charts`)**:
  - `BlurText`, `GeneratingOverlay`, `LiquidGlass`, `ShinyText`, `HeroDotBackground`, `DotGrid`, `Waves`, OGL WebGL shaders (`Aurora`, `Prism`, `PrismaticBurst`, `RainbowAurora`, `RippleWave`), `Dust` WebGL2 particle dissolution (`DustStage`, `Collapse`, `dissolve`, `useDustList`, `dustAway*`), and `FractalDots` OffscreenCanvas Blob Worker engine.
  - Canvas dither charts (`AreaChart`, `LineChart`, `BarChart`, `Sparkline`, `PieChart`, `RadarChart`, `ChartTooltip`, `CHART_MOTION`, `useDitherMotion`) with MIT attribution to `Boring-Software-Inc/dither-kit` (`packages/laper-design/src/charts/dither-kit/VENDOR.md`).
- **Interactive Playground & Unit Tests (`apps/playground`, `packages/laper-design/src/__tests__`)**:
  - Standalone Vite showcase playground demonstrating tokens, surfaces, motion physics, caret bench, primitives, signature UI, AI primitives, effects, and dither charts in light and dark modes.
  - Core foundation & receipt deterministic layout test suites via `bun test`.
