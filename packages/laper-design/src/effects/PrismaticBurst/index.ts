/**
 * [INPUT]: ./PrismaticBurst · ./shaders · ./utils
 * [OUTPUT]: PrismaticBurst component, types, shaders, and color utilities
 * [POS]: packages/laper-design/src/effects/PrismaticBurst/index.ts
 * [PROTOCOL]: Update this header on change.
 */

export {
  default,
  PrismaticBurst,
  type PrismaticBurstProps,
  type PrismaticBurstAnimationType,
  type PrismaticBurstPerformanceMode,
} from './PrismaticBurst';
export {
  vertexShader as prismaticBurstVertexShader,
  fragmentShaderHigh as prismaticBurstFragmentShaderHigh,
  fragmentShaderNormal as prismaticBurstFragmentShaderNormal,
} from './shaders';
export { hexToRgb01 as prismaticHexToRgb01, toPx as prismaticToPx } from './utils';
