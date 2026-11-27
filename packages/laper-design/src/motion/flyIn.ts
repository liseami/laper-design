/**
 * [INPUT]: Pure math (Math.random)
 * [OUTPUT]: flyInVars(index) — inline CSS custom properties for `.stagger-item.stagger-item--fly`
 * [POS]: packages/laper-design/src/motion/flyIn.ts — multi-directional golden-angle card arrival scheduler.
 * [PROTOCOL]: Update this header on change.
 */

const FLY_STEP_MS = 100;
const FLY_WRAP = 12;
const GOLDEN_ANGLE_DEG = 37;
const FLY_DISTANCE_MIN = 600;
const FLY_DISTANCE_SPAN = 400;
const FLY_ROTATE_SPAN = 60;
const FLY_TILT_SPAN = 30;

export type FlyInVars = Record<string, string | number>;

/** Computes inline CSS custom properties for `.stagger-item.stagger-item--fly` (parent needs `perspective`) */
export function flyInVars(index: number): FlyInVars {
  const angle = Math.random() * 360 + index * GOLDEN_ANGLE_DEG;
  const distance = FLY_DISTANCE_MIN + Math.random() * FLY_DISTANCE_SPAN;
  const rad = (angle * Math.PI) / 180;
  return {
    '--stagger-i': index % FLY_WRAP,
    '--stagger-step': `${FLY_STEP_MS}ms`,
    '--fly-x': `${Math.round(Math.cos(rad) * distance)}px`,
    '--fly-y': `${Math.round(Math.sin(rad) * distance)}px`,
    '--fly-rot': `${((Math.random() - 0.5) * FLY_ROTATE_SPAN).toFixed(1)}deg`,
    '--fly-rx': `${((Math.random() - 0.5) * FLY_TILT_SPAN).toFixed(1)}deg`,
    '--fly-ry': `${((Math.random() - 0.5) * FLY_TILT_SPAN).toFixed(1)}deg`,
  };
}
