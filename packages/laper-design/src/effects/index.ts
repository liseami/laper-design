/**
 * [INPUT]: All visual effect components & particle dissolution runtime under ./
 * [OUTPUT]: Subpath barrel for `laper-design/effects`
 * [POS]: packages/laper-design/src/effects/index.ts
 * [PROTOCOL]: Update this header on change.
 */

export { BlurText, type BlurTextProps, type BlurTextSnapshot } from './BlurText';
export {
  GeneratingOverlay,
  GENERATING_FALLBACK_COLOR,
  type GeneratingOverlayProps,
} from './GeneratingOverlay';
export { LiquidGlass, type LiquidGlassProps } from './LiquidGlass';
export { Waves, type WavesProps } from './Waves';
export { Aurora, type AuroraProps } from './Aurora';
export { Prism, type PrismProps } from './Prism';
export {
  PrismaticBurst,
  prismaticBurstVertexShader,
  prismaticBurstFragmentShaderHigh,
  prismaticBurstFragmentShaderNormal,
  prismaticHexToRgb01,
  prismaticToPx,
  type PrismaticBurstProps,
  type PrismaticBurstAnimationType,
  type PrismaticBurstPerformanceMode,
} from './PrismaticBurst';
export { RainbowAurora, type RainbowAuroraProps } from './RainbowAurora';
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
export { ShinyText, type ShinyTextProps } from './ShinyText';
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
