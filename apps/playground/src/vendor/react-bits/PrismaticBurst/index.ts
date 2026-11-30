/**
 * [INPUT]: ./PrismaticBurst · ./shaders · ./utils
 * [OUTPUT]: PrismaticBurst component, types, shaders, and color utilities
 * [POS]: apps/playground/src/vendor/react-bits/PrismaticBurst/index.ts — playground-only demo, excluded from the laper-design npm package
 * [SOURCE]: adapted from React Bits "Prismatic Burst" by David Haz — https://reactbits.dev/backgrounds/prismatic-burst
 *           License: MIT + Commons Clause (see ./NOTICE.md). Never re-export from laper-design.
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
