/**
 * [INPUT]: All visual effect components & particle dissolution runtime under ./
 * [OUTPUT]: Subpath barrel for `laper-design/effects`
 * [POS]: packages/laper-design/src/effects/index.ts
 * [PROTOCOL]: Update this header on change.
 */

export { LiquidGlass, type LiquidGlassProps } from './LiquidGlass';
export { Aurora, type AuroraProps } from './Aurora';
export {
  RippleWave,
  rippleWaveVertexShader,
  rippleWaveFragmentShader,
  type RippleWaveProps,
} from './RippleWave';
export {
  DotGrid,
  type DotGridProps,
  type DotGridStore,
  type DotGridViewportState,
} from './DotGrid';
export { HeroDotBackground, type HeroDotBackgroundProps } from './HeroDotBackground';
export {
  Collapse,
  DUST_KEY,
  DUST_ID,
  DUST_MAX_ITEMS,
  DustStage,
  dissolve,
  useDustList,
  dustAway,
  dustAwayId,
  dustAwayIds,
  prepareDust,
  dustSupported,
  dustMaxTexture,
  dustBatch,
  type DustDirection,
  type DustAwayOptions,
  type DustPiece,
  type DustBatch,
} from './Dust';
export {
  FractalDots,
  createFractalDotsEngine,
  type FractalDotsProps,
  type FractalDotsEngine,
  type RgbTuple,
} from './FractalDots';
