/**
 * [INPUT]: ./RippleWave · ./shaders
 * [OUTPUT]: RippleWave component, RippleWaveProps, and shader strings
 * [POS]: packages/laper-design/src/effects/RippleWave/index.ts
 * [PROTOCOL]: Update this header on change.
 */

export { default, RippleWave, type RippleWaveProps } from './RippleWave';
export {
  vertexShader as rippleWaveVertexShader,
  fragmentShader as rippleWaveFragmentShader,
} from './shaders';
