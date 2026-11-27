/**
 * [INPUT]: `Transition` type from framer-motion (type-only import, zero runtime dependency)
 * [OUTPUT]: DUR · EASE · EASE_CSS · SPRING · TRANSITION · VARIANTS · SCALE · CARET · DUST
 * [POS]: packages/laper-design/src/motion/motion.ts — single source of truth for critically-damped motion tokens.
 *
 * Zero-Overshoot Law:
 *   All springs are critically damped or overdamped: ζ = damping / (2 * sqrt(stiffness * mass)) >= 1.
 *   All cubic-bezier control points satisfy y <= 1. Animations settle decisively without bounce.
 *
 * [PROTOCOL]: Update this header on change. Mirror CSS curves in src/styles/tokens.css.
 */

import type { Transition } from 'framer-motion';

/* ═══════════════════════════════════════════════════════════════════════════
 * DUR — Duration Ladder (seconds, Framer Motion scale)
 * ═══════════════════════════════════════════════════════════════════════════ */
export const DUR = {
  /** 0.12s — Instant micro feedback (press highlight, tiny state toggle) */
  xfast: 0.12,
  /** 0.15s — Snappy open/close (menus, toolbars, standard exits) */
  fast: 0.15,
  /** 0.20s — Standard transition (fades, typical enter) */
  quick: 0.2,
  /** 0.24s — Content settle (list rows, small card offsets) */
  base: 0.24,
  /** 0.32s — Composed expansion (modals, drawers, large panels) */
  gentle: 0.32,
  /** 0.42s — Deliberate emphasis (secondary hero sections, long travel) */
  slow: 0.42,
  /** 0.55s — Grand entrance (primary hero blocks) */
  grand: 0.55,
} as const;

/* ═══════════════════════════════════════════════════════════════════════════
 * EASE — Cubic-Bezier Curves (all control points y <= 1, zero overshoot)
 * ═══════════════════════════════════════════════════════════════════════════ */
export type EaseBezier = [number, number, number, number];

export const EASE = {
  /** Primary signature curve: brisk launch, poised landing */
  settle: [0.22, 0.8, 0.36, 1] as EaseBezier,
  /** iOS-inspired modal/drawer deceleration */
  drawer: [0.32, 0.72, 0, 1] as EaseBezier,
  /** Hero/editorial entrance */
  entrance: [0.2, 0.7, 0.2, 1] as EaseBezier,
  /** Expo-out for progress fills and long-tail glides */
  glide: [0.16, 1, 0.3, 1] as EaseBezier,
  /** Layout reorder/reflow */
  layoutEase: [0.22, 1, 0.36, 1] as EaseBezier,
  /** Crisp and responsive (NavRail & toolbars) */
  snap: [0.2, 0, 0, 1] as EaseBezier,
  /** Symmetric standard curve (dialogs & tooltips) */
  standard: [0.4, 0, 0.2, 1] as EaseBezier,
  /** Accelerating hard exit (toasts) */
  exitHard: [0.4, 0, 1, 1] as EaseBezier,
  /** Multi-directional card arrival (matches CSS `ease`) */
  arrive: [0.25, 0.1, 0.25, 1] as EaseBezier,
  /** Row collapse curve after item removal (Dust FLIP) */
  collapse: [0.38, 0.7, 0.125, 1] as EaseBezier,
  /** Named Framer built-in easeOut */
  out: 'easeOut',
} as const;

/* ═══════════════════════════════════════════════════════════════════════════
 * EASE_CSS — CSS string equivalents of EASE for inline transitions
 * ═══════════════════════════════════════════════════════════════════════════ */
const toCssBezier = (curve: EaseBezier): string => `cubic-bezier(${curve.join(', ')})`;

export const EASE_CSS = {
  settle: toCssBezier(EASE.settle),
  drawer: toCssBezier(EASE.drawer),
  entrance: toCssBezier(EASE.entrance),
  glide: toCssBezier(EASE.glide),
  layoutEase: toCssBezier(EASE.layoutEase),
  snap: toCssBezier(EASE.snap),
  standard: toCssBezier(EASE.standard),
  exitHard: toCssBezier(EASE.exitHard),
  arrive: toCssBezier(EASE.arrive),
  collapse: toCssBezier(EASE.collapse),
  out: 'ease-out',
} as const;

/* ═══════════════════════════════════════════════════════════════════════════
 * SPRING — Critically-Damped & Overdamped Springs (ζ >= 1, zero bounce)
 * ═══════════════════════════════════════════════════════════════════════════ */
export const SPRING = {
  /** Hover/tap micro-interaction (ζ = 1.00) */
  tap: { type: 'spring', stiffness: 400, damping: 40 },
  /** Panels & active indicators (ζ ≈ 1.02) */
  panel: { type: 'spring', stiffness: 420, damping: 35, mass: 0.7 },
  /** Layout reflow shifts (ζ ≈ 1.01) */
  layoutSpring: { type: 'spring', stiffness: 300, damping: 35 },
  /** Drawers & large floating sheets (ζ ≈ 1.02) */
  drawerSpring: { type: 'spring', stiffness: 280, damping: 34 },
  /** Celebratory letter/card reveal (ζ ≈ 1.01) */
  pop: { type: 'spring', stiffness: 110, damping: 20, mass: 0.9 },
} as const satisfies Record<string, Transition>;

/* ═══════════════════════════════════════════════════════════════════════════
 * TRANSITION — Ready-to-pass Framer Motion Transition Presets
 * ═══════════════════════════════════════════════════════════════════════════ */
export const TRANSITION = {
  enter: { duration: DUR.quick, ease: EASE.settle },
  exit: { duration: DUR.fast, ease: EASE.out },
  menu: { duration: DUR.fast, ease: EASE.out },
  modal: { duration: DUR.gentle, ease: EASE.drawer },
  dialog: { duration: DUR.fast, ease: EASE.standard },
  panelOpen: { duration: DUR.gentle, ease: EASE.drawer },
  panelClose: { duration: DUR.quick, ease: EASE.drawer },
  marketing: { duration: DUR.grand, ease: EASE.entrance },
  fade: { duration: DUR.quick, ease: EASE.out },
  layoutShift: SPRING.layoutSpring,
} as const satisfies Record<string, Transition>;

/* ═══════════════════════════════════════════════════════════════════════════
 * VARIANTS — Initial / Animate / Exit Geometry Presets
 * ═══════════════════════════════════════════════════════════════════════════ */
export const VARIANTS = {
  menuPop: {
    initial: { opacity: 0, scale: 0.95, y: 8 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.95, y: 8 },
  },
  submenuSlide: {
    initial: { opacity: 0, x: -10 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -10 },
  },
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  riseIn: {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 12 },
  },
  settleIn: {
    initial: { opacity: 0, y: 20, scale: 0.96 },
    animate: { opacity: 1, y: 0, scale: 1 },
  },
  backdropFade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  dialogPop: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9 },
  },
} as const;

/* ═══════════════════════════════════════════════════════════════════════════
 * SCALE — Tactile Press/Hover Magnitudes
 * ═══════════════════════════════════════════════════════════════════════════ */
export const SCALE = {
  hover: 1.02,
  tap: 0.98,
} as const;

/* ═══════════════════════════════════════════════════════════════════════════
 * CARET — Zed / Neovide Critically-Damped 4-Corner Caret Physics Constants
 *   x(t) = (x0 + (v0 + ω·x0)·t)·e^(-ω·t), ω = 4 / length, ζ = 1 (zero overshoot)
 * ═══════════════════════════════════════════════════════════════════════════ */
export const CARET = {
  length: 0.125,
  shortLength: 0.05,
  snapLength: 0.02,
  resetThreshold: 0.075,
  trailSize: 1,
  rankFactors: [1, 0.9, 0.5, 0.3] as readonly number[],
  leadingAlignment: 0.5,
  shortMoveCells: 8,
  maxFrame: 0.033,
  maxTrail: 100,
  epsilonReset: 0.001,
  epsilonActive: 0.01,
  epsilonCorner: 0.5,
  epsilonGeometry: 0.01,
  width: 2,
  blink: 0.5,
} as const;

/* ═══════════════════════════════════════════════════════════════════════════
 * DUST — Particle Dissolution Physics Constants
 * ═══════════════════════════════════════════════════════════════════════════ */
export const DUST = {
  pitch: 1,
  speedMin: 0.1,
  speedMax: 0.2,
  speedScale: 420,
  gravity: 120,
  timeScale: 2,
  lifetimeMin: 0.7,
  lifetimeMax: 1.5,
  fade: 0.3,
  sweepWindow: 0.8,
  maxHeight: 1800,
  maxParticles: 120000,
  maxParticlesLow: 30000,
  sweepSeconds: 0.8,
  collapseSeconds: 0.8,
  sinkOmegaMin: 4,
  sinkOmegaMax: 7,
  sinkSeconds: 1.1,
} as const;
