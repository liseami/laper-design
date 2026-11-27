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
  label: string;
  group: 'Foundation' | 'Components';
  icon: LucideIcon;
  tagline: string;
}

export const SECTIONS: readonly SectionMeta[] = [
  {
    id: 'overview',
    label: 'Overview',
    group: 'Foundation',
    icon: Compass,
    tagline: 'Philosophy, quick start, and subpath architecture',
  },
  {
    id: 'colors',
    label: 'Color Spectrum',
    group: 'Foundation',
    icon: Palette,
    tagline: '37-color honeycomb spectrum, smart contrast & FNV-1a seeds',
  },
  {
    id: 'surfaces',
    label: 'Surfaces & Type',
    group: 'Foundation',
    icon: Layers,
    tagline: 'Warm paper surface ladder, compressed type scale & squircles',
  },
  {
    id: 'motion',
    label: 'Motion & Caret',
    group: 'Foundation',
    icon: Activity,
    tagline: 'Critically-damped springs (ζ ≥ 1), shimmer, stagger & global caret',
  },
  {
    id: 'primitives',
    label: 'Primitives',
    group: 'Components',
    icon: SlidersHorizontal,
    tagline: 'Radix-backed inputs, menus, buttons, toggles, alerts & panels',
  },
  {
    id: 'signature',
    label: 'Signature UI',
    group: 'Components',
    icon: Ticket,
    tagline: 'Receipt, Ticket, Keycap, WoolRope, CardEars, LetterPaper & RecordsTable',
  },
  {
    id: 'ai',
    label: 'AI Primitives',
    group: 'Components',
    icon: Bot,
    tagline: 'ThinkingTrace, ToolTrace, GlideMenu, StreamText, PixelLoader & CodeBlock',
  },
  {
    id: 'effects-charts',
    label: 'Effects & Charts',
    group: 'Components',
    icon: Sparkles,
    tagline: 'GeneratingOverlay, LiquidGlass, WebGL shaders & Dither-Kit charts',
  },
] as const;
