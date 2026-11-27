/**
 * [INPUT]: SCALE and SPRING from ../../motion
 * [OUTPUT]: Shared Button sizing, padding, variant, glow, emphasis, and prismatic theme constants
 * [POS]: packages/laper-design/src/primitives/Button/constants.ts — single source of truth for Button styling
 * [PROTOCOL]: Update this header on change.
 */

import type { CSSProperties } from 'react';
import { SCALE, SPRING } from '../../motion';

export const DESIGN_CONSTANTS = {
  SHAKE_DURATION: 500,
  SPRING_STIFFNESS: SPRING.tap.stiffness,
  SPRING_DAMPING: SPRING.tap.damping,
  SHINY_DURATION: 1.2,
  PULSE_DURATION: 1.5,
  HOVER_SCALE: SCALE.hover,
  TAP_SCALE: SCALE.tap,
  LOADING_OPACITY: 0.7,
  ICON_OPACITY: 0.7,
} as const;

export const SIZE_CONFIG = {
  small: {
    height: 'h-7',
    gap: 'gap-1.5',
    text: 'text-sm',
    weight: 'font-medium',
  },
  medium: {
    height: 'h-8',
    gap: 'gap-2',
    text: 'text-base',
    weight: 'font-medium',
  },
  large: {
    height: 'h-9 xl:h-10',
    gap: 'gap-2',
    text: 'text-base',
    weight: 'font-medium',
  },
} as const;

export const PADDING_CONFIG = {
  small: {
    base: 'px-3',
    withLeftIcon: 'pl-2.5 pr-3.5',
    withRightIcon: 'pl-3.5 pr-2.5',
    withBothIcons: 'px-2.5',
  },
  medium: {
    base: 'px-4',
    withLeftIcon: 'pl-3 pr-5',
    withRightIcon: 'pl-5 pr-3',
    withBothIcons: 'px-3',
  },
  large: {
    base: 'px-4 xl:px-5',
    withLeftIcon: 'pl-3.5 pr-5 xl:pl-4 xl:pr-6',
    withRightIcon: 'pl-5 pr-3.5 xl:pl-6 xl:pr-4',
    withBothIcons: 'px-3.5 xl:px-4',
  },
} as const;

export const ICON_SIZE_MAP = {
  small: 'w-3.5 h-3.5',
  medium: 'w-4 h-4',
  large: 'w-4 h-4 xl:w-4.5 xl:h-4.5',
} as const;

export const VARIANT_STYLES = {
  primary:
    'group relative overflow-hidden bg-(--btn-emphasis-bg) text-primary-foreground ring ring-(--btn-emphasis-ring) shadow-xs border-0',
  info: 'group relative overflow-hidden bg-(--btn-emphasis-bg) text-white ring ring-(--btn-emphasis-ring) shadow-xs border-0',
  warning:
    'group relative overflow-hidden bg-(--btn-emphasis-bg) text-white ring ring-(--btn-emphasis-ring) shadow-xs border-0',
  ink: 'group relative overflow-hidden bg-(--btn-emphasis-bg) text-background ring ring-(--btn-emphasis-ring) shadow-xs border-0',
  secondary:
    'bg-background text-foreground border border-border relative overflow-hidden shadow-sm hover:bg-accent',
  ghost: 'bg-transparent !shadow-none border-0 text-foreground hover:bg-accent',
  outline:
    'bg-transparent text-foreground border border-border hover:border-primary hover:text-primary !shadow-none',
  selected: 'bg-sidebar-accent text-foreground border-0 !shadow-none',
  icon: 'bg-transparent !shadow-none p-0 w-7 h-7 text-foreground hover:text-primary',
  danger:
    'group relative overflow-hidden bg-(--btn-emphasis-bg) text-destructive-foreground ring ring-(--btn-emphasis-ring) shadow-xs border-0',
  prismatic:
    'group text-white relative overflow-hidden border-0 ring ring-black/15 shadow-xs',
  dashed:
    'bg-transparent text-muted-foreground border border-dashed border-border !shadow-none hover:border-primary/50 hover:text-foreground disabled:hover:border-border disabled:hover:text-muted-foreground',
} as const;

export const EMPHASIS_TOKENS: Record<string, string> = {
  primary: 'var(--primary)',
  info: 'var(--info)',
  warning: 'var(--warning)',
  danger: 'var(--destructive)',
  ink: 'var(--foreground)',
};

export const emphasisStyle = (
  variant: string,
): Record<string, string> | undefined => {
  const token = EMPHASIS_TOKENS[variant];
  if (!token) return undefined;
  return {
    '--btn-emphasis-ring': `color-mix(in oklch, ${token}, black 10%)`,
    '--btn-emphasis-bg': `color-mix(in oklch, ${token}, white 30%)`,
    '--btn-emphasis-from': `color-mix(in oklch, ${token}, white 15%)`,
    '--btn-emphasis-to': token,
  };
};

export const PRISMATIC_EMPHASIS_VARS: Record<string, string> = {
  '--btn-emphasis-bg': 'rgba(255, 255, 255, 0.34)',
  '--btn-emphasis-from': 'rgba(255, 255, 255, 0.18)',
  '--btn-emphasis-to': 'rgba(255, 255, 255, 0)',
};

export const GLOW_COLORS: Record<string, string> = {
  primary: 'color-mix(in srgb, var(--primary) 30%, transparent)',
  secondary: 'color-mix(in srgb, var(--foreground) 10%, transparent)',
  ghost: 'transparent',
  outline: 'transparent',
  selected: 'transparent',
  icon: 'transparent',
  danger: 'color-mix(in srgb, var(--destructive) 30%, transparent)',
  prismatic: 'color-mix(in srgb, var(--primary) 40%, transparent)',
  dashed: 'transparent',
};

export const PRISMATIC_CONFIG = {
  intensity: 15,
  speed: 0.4,
  animationType: 'rotate3d',
  colors: [
    '#0a0a09',
    '#1a4a35',
    '#245f45',
    '#2f855a',
    '#34b374',
    '#1e6847',
  ],
  distort: 30,
  rayCount: 18,
  mixBlendMode: 'normal',
} as const;

export const PRISMATIC_THEMES: Record<
  string,
  { gradient: string; colors: readonly string[]; glow: string }
> = {
  green: {
    gradient:
      'linear-gradient(135deg, var(--primary) 0%, var(--tech-green-dark) 50%, var(--tech-green) 100%)',
    colors: PRISMATIC_CONFIG.colors,
    glow: GLOW_COLORS.prismatic,
  },
  bronze: {
    gradient:
      'linear-gradient(135deg, #5c3a1e 0%, #8a6a3a 50%, #b8893f 100%)',
    colors: ['#5c3a1e', '#7a5630', '#8a6a3a', '#b8893f', '#c89b5a', '#9c7a45'],
    glow: 'color-mix(in srgb, #b8893f 45%, transparent)',
  },
};

export const STATIC_STYLES: { emojiIcon: CSSProperties } = {
  emojiIcon: {
    fontFamily: 'Noto Color Emoji, Apple Color Emoji, Segoe UI Emoji',
    textAlign: 'center',
  },
};
