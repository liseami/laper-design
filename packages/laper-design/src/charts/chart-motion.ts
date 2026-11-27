/**
 * [INPUT]: Pure constants (zero runtime dependencies)
 * [OUTPUT]: CHART_MOTION — canonical dither canvas entrance & bloom presets (milliseconds)
 * [POS]: packages/laper-design/src/charts/chart-motion.ts
 * [PROTOCOL]: Update this header on change.
 */

export const CHART_MOTION = Object.freeze({
  active: Object.freeze({
    animate: true,
    animationDuration: 680,
    bloom: 'low' as const,
    bloomOnHover: true,
  }),
  reduced: Object.freeze({
    animate: false,
    animationDuration: 0,
    bloom: 'off' as const,
    bloomOnHover: false,
  }),
});
