import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  Bot,
  Compass,
  Layers,
  Palette,
  SlidersHorizontal,
  Sparkles,
  Ticket,
} from 'lucide-react';

export type SectionId =
  | 'overview'
  | 'colors'
  | 'surfaces'
  | 'motion'
  | 'primitives'
  | 'signature'
  | 'ai'
  | 'effects-charts';

export interface SectionMeta {
  id: SectionId;
  index: string;
  label: string;
  group: 'Foundation' | 'Components';
  icon: LucideIcon;
  count: number;
  importPath: string;
  tagline: string;
}

export interface SearchEntry {
  id: string;
  title: string;
  description: string;
  sectionId: SectionId;
  anchorId?: string;
  keywords?: readonly string[];
}

export const SECTIONS: readonly SectionMeta[] = [
  {
    id: 'overview',
    index: '01',
    label: 'Overview',
    group: 'Foundation',
    icon: Compass,
    count: 12,
    importPath: 'laper-design',
    tagline: 'Philosophy, living bento showcase, quick start & subpath map',
  },
  {
    id: 'colors',
    index: '02',
    label: 'Color Spectrum',
    group: 'Foundation',
    icon: Palette,
    count: 37,
    importPath: 'laper-design/tokens',
    tagline: '37-color Racing Green honeycomb, WCAG contrast & FNV-1a seeds',
  },
  {
    id: 'surfaces',
    index: '03',
    label: 'Surfaces & Type',
    group: 'Foundation',
    icon: Layers,
    count: 14,
    importPath: 'laper-design/styles',
    tagline: 'Warm paper surface ladder, compressed UI scale & squircles',
  },
  {
    id: 'motion',
    index: '04',
    label: 'Motion & Caret',
    group: 'Foundation',
    icon: Activity,
    count: 6,
    importPath: 'laper-design/motion',
    tagline: 'Critically-damped springs (ζ ≥ 1), shimmer, TextMorph & caret',
  },
  {
    id: 'primitives',
    index: '05',
    label: 'Primitives',
    group: 'Components',
    icon: SlidersHorizontal,
    count: 28,
    importPath: 'laper-design/primitives',
    tagline: 'Radix-backed buttons, controls, forms, overlays, alerts & shell',
  },
  {
    id: 'signature',
    index: '06',
    label: 'Signature UI',
    group: 'Components',
    icon: Ticket,
    count: 18,
    importPath: 'laper-design/signature',
    tagline: 'Receipt, Ticket, Keycap, WoolRope, CardEars, LetterPaper & Table',
  },
  {
    id: 'ai',
    index: '07',
    label: 'AI Primitives',
    group: 'Components',
    icon: Bot,
    count: 7,
    importPath: 'laper-design/ai',
    tagline: 'ThinkingTrace, ToolTrace, GlideMenu, StreamText, PixelLoader & CodeBlock',
  },
  {
    id: 'effects-charts',
    index: '08',
    label: 'Effects & Charts',
    group: 'Components',
    icon: Sparkles,
    count: 14,
    importPath: 'laper-design/effects',
    tagline: 'OGL WebGL shaders, CSS/Canvas effects & Bayer Dither-Kit charts',
  },
] as const;

export const DEFAULT_SECTION_ID: SectionId = 'primitives';

export const SECTION_IDS = new Set<SectionId>(SECTIONS.map((s) => s.id));

export const SEARCH_INDEX: readonly SearchEntry[] = [
  // Foundation anchors
  {
    id: 'honeycomb-spectrum',
    title: 'HoneycombColorPicker & 37-Color Spectrum',
    description: 'Perceptual Racing Green honeycomb, WCAG contrast & HSL metrics',
    sectionId: 'colors',
    anchorId: 'honeycomb',
    keywords: ['color', 'palette', 'wcag', 'racing green', 'picker'],
  },
  {
    id: 'smart-color',
    title: 'getSmartColor Separation',
    description: 'Maximizes RGB Euclidean distance from previous swatches',
    sectionId: 'colors',
    anchorId: 'smart-color',
    keywords: ['distance', 'contrast', 'algorithm'],
  },
  {
    id: 'fnv-seed',
    title: 'FNV-1a Entity Seeding',
    description: 'Deterministic hash colors for EntityChip, Keycap & AvatarGenerator',
    sectionId: 'colors',
    anchorId: 'fnv-seed',
    keywords: ['hash', 'seed', 'entity', 'avatar'],
  },
  {
    id: 'surface-ladder',
    title: '5-Tier Warm Paper Surface Ladder',
    description: '--window, --ticket-face, --panel, --card & --muted in light/dark',
    sectionId: 'surfaces',
    anchorId: 'surface-ladder',
    keywords: ['surface', 'theme', 'dark mode', 'paper', 'tokens'],
  },
  {
    id: 'typography-scale',
    title: 'Typography Ladder & Screenplay Courier',
    description: 'Compressed UI scale (10–20px), Courier Prime & tabular numerals',
    sectionId: 'surfaces',
    anchorId: 'typography',
    keywords: ['font', 'type', 'courier', 'tabular', 'price'],
  },
  {
    id: 'squircle-radii',
    title: 'Squircle Radii & .glow-input',
    description: 'CSS corner-shape: squircle with @supports fallback & primary glow',
    sectionId: 'surfaces',
    anchorId: 'squircles',
    keywords: ['radius', 'border', 'glow', 'input'],
  },
  {
    id: 'spring-physics',
    title: 'SPRING Presets & EASE Curves',
    description: 'Zero-overshoot critically-damped springs (ζ ≥ 1) & cubic-beziers',
    sectionId: 'motion',
    anchorId: 'springs',
    keywords: ['animation', 'physics', 'bezier', 'framer'],
  },
  {
    id: 'shimmer-band',
    title: 'Unified .laper-shimmer-band',
    description: 'Compositor-only transform shimmer driven by CSS custom properties',
    sectionId: 'motion',
    anchorId: 'shimmer',
    keywords: ['loading', 'sweep', 'gpu'],
  },
  {
    id: 'text-morph',
    title: 'TextMorph',
    description: 'Per-character diff morph transition with optional RGB chromatic glitch',
    sectionId: 'motion',
    anchorId: 'text-morph',
    keywords: ['glitch', 'morph', 'text', 'transition'],
  },
  {
    id: 'stagger-choreography',
    title: 'CSS .stagger-item Choreography',
    description: '9 pure-CSS stagger presets driven by --stagger-i',
    sectionId: 'motion',
    anchorId: 'stagger',
    keywords: ['cards', 'deal', 'fly', 'list'],
  },
  {
    id: 'global-caret',
    title: 'GlobalCaretLayer',
    description: 'Zed-inspired 4-corner spring caret with data-caret="native" opt-out',
    sectionId: 'motion',
    anchorId: 'caret',
    keywords: ['cursor', 'caret', 'typing', 'input'],
  },

  // Components — Primitives
  {
    id: 'prim-buttons',
    title: 'Button, CircleButton & IconButton',
    description: '11 variants including prismatic, ink, KeyboardHint & Promise auto-loading',
    sectionId: 'primitives',
    anchorId: 'primitives-buttons',
    keywords: ['cta', 'action', 'key', 'keyboard'],
  },
  {
    id: 'prim-controls',
    title: 'Toggle, SegmentedControl, OptionRow & Tabs',
    description: 'Squircle switches, spring-sliding segments & selection rows',
    sectionId: 'primitives',
    anchorId: 'primitives-controls',
    keywords: ['switch', 'segment', 'radio', 'tabs'],
  },
  {
    id: 'prim-forms',
    title: 'Input, Select, NumberStepper, ChipsInput & DatePicker',
    description: 'Complete Radix-backed form toolkit with Progress & Calendar',
    sectionId: 'primitives',
    anchorId: 'primitives-forms',
    keywords: ['form', 'calendar', 'date', 'chips', 'progress'],
  },
  {
    id: 'prim-overlays',
    title: 'Alert, ToastContainer, Tip, Popover & DropdownMenu',
    description: 'Imperative dialogs, ink-pill tooltips & glass menus',
    sectionId: 'primitives',
    anchorId: 'primitives-feedback',
    keywords: ['modal', 'toast', 'tooltip', 'menu', 'dialog', 'loading', 'skeleton'],
  },
  {
    id: 'prim-shell',
    title: 'NavRail, SoftPanel, AppleCard, Pagination & EmptyState',
    description: 'Workspace layout chrome and structured empty states',
    sectionId: 'primitives',
    anchorId: 'primitives-surfaces',
    keywords: ['sidebar', 'rail', 'panel', 'card', 'empty', 'badge', 'tag'],
  },

  // Components — Signature
  {
    id: 'sig-receipt',
    title: 'Receipt System & ReceiptChangelogCard',
    description: 'Radial-mask transparent notches, ReceiptSignedStub & inked barcodes',
    sectionId: 'signature',
    anchorId: 'signature-receipt',
    keywords: ['paper', 'barcode', 'flourish', 'signature', 'stub'],
  },
  {
    id: 'sig-ticket',
    title: 'Ticket & TicketTool',
    description: 'Perforated sidebar shell with letterpress etched title band',
    sectionId: 'signature',
    anchorId: 'signature-ticket',
    keywords: ['sidebar', 'tear', 'perforated', 'etched'],
  },
  {
    id: 'sig-keycap',
    title: 'Keycap & CuteTag',
    description: 'Single-hue 4-surface derived keycap badges & pill tags',
    sectionId: 'signature',
    anchorId: 'signature-keycap',
    keywords: ['shortcut', 'kbd', 'badge', 'tag'],
  },
  {
    id: 'sig-paper',
    title: 'CardEars, WoolRope, LetterPaper, A4PaperStack & ElectricBorder',
    description: 'Concave fillet tabs, sagging corkboard rope, binder memos & A4 stack',
    sectionId: 'signature',
    anchorId: 'signature-paper-tactile',
    keywords: ['ears', 'rope', 'eyelet', 'letter', 'a4', 'electric'],
  },
  {
    id: 'sig-entities',
    title: 'HoneycombColorPicker, EntityChip, AvatarGenerator & SelectionCapsule',
    description: 'Porthole avatars, 5-tone ValuePill & floating selection toolbar',
    sectionId: 'signature',
    anchorId: 'signature-entities',
    keywords: ['entity', 'monogram', 'avatar', 'porthole', 'selection', 'capsule'],
  },
  {
    id: 'sig-table',
    title: 'RecordsTable, CommandPalette & TableOfContents',
    description: 'TanStack grid with inline edit, grouping, filter bar & TOC rail',
    sectionId: 'signature',
    anchorId: 'signature-records',
    keywords: ['table', 'grid', 'filter', 'search', 'toc'],
  },

  // Components — AI
  {
    id: 'ai-agent',
    title: 'ThinkingTrace, ToolTrace & StreamText',
    description: 'Auto-expanding reasoning disclosure, tool steps & blur-tail streaming',
    sectionId: 'ai',
    anchorId: 'ai-agent-stage',
    keywords: ['agent', 'llm', 'reasoning', 'streaming', 'chat'],
  },
  {
    id: 'ai-pixel',
    title: 'PixelLoader & ShimmerText',
    description: '4 pure-CSS 3x3 pixel matrix loaders with live elapsed counter',
    sectionId: 'ai',
    anchorId: 'ai-pixel-loader',
    keywords: ['loader', 'spinner', 'drive', 'orbit', 'equalizer'],
  },
  {
    id: 'ai-glide',
    title: 'GlideMenu',
    description: 'Spring-gliding highlight action rail with keyboard navigation',
    sectionId: 'ai',
    anchorId: 'ai-glide-menu',
    keywords: ['menu', 'slash', 'commands'],
  },
  {
    id: 'ai-code',
    title: 'CodeBlock',
    description: 'Zero-dependency syntax highlighter with line numbers & copy feedback',
    sectionId: 'ai',
    anchorId: 'ai-codeblock',
    keywords: ['syntax', 'code', 'highlight', 'copy'],
  },

  // Components — Effects & Charts
  {
    id: 'fx-webgl',
    title: 'Aurora, PrismaticBurst & Waves (WebGL Theater)',
    description: 'On-demand OGL WebGL shaders & flowing wave canvas',
    sectionId: 'effects-charts',
    anchorId: 'effects-shader-theater',
    keywords: ['webgl', 'shader', 'ogl', 'aurora', 'prismatic', 'waves', 'react bits'],
  },
  {
    id: 'fx-css',
    title: 'BlurText, ShinyText, LiquidGlass, DotGrid & HeroDotBackground',
    description: 'React Bits text reveals, frosted glass & interactive dot canvas',
    sectionId: 'effects-charts',
    anchorId: 'effects-css-canvas',
    keywords: ['glass', 'blur', 'dots', 'hero', 'shiny', 'react bits'],
  },
  {
    id: 'fx-charts-cartesian',
    title: 'Dither-Kit Cartesian Charts (Area, Bar, Line, Sparkline)',
    description: 'Bayer-dithered Canvas charts synchronized with light/dark RGB tokens',
    sectionId: 'effects-charts',
    anchorId: 'charts-cartesian',
    keywords: ['chart', 'graph', 'dither', 'analytics', 'sparkline', 'area', 'bar', 'line'],
  },
  {
    id: 'fx-charts-polar',
    title: 'Dither-Kit Polar Charts (PieChart & RadarChart)',
    description: 'Bayer-dithered radial breakdown and multi-axis radar charts',
    sectionId: 'effects-charts',
    anchorId: 'charts-polar',
    keywords: ['pie', 'radar', 'polar', 'chart'],
  },
] as const;
