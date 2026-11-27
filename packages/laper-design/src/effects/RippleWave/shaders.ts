/**
 * [INPUT]: Pure GLSL shader source strings
 * [OUTPUT]: vertexShader · fragmentShader (dual-layer radial ripple wave with distance & time decay)
 * [POS]: packages/laper-design/src/effects/RippleWave/shaders.ts
 * [PROTOCOL]: Update this header on change.
 */

export const vertexShader = `
  attribute vec2 position;
  attribute vec2 uv;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

export const fragmentShader = `
  precision highp float;

  varying vec2 vUv;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uProgress;
  uniform vec2 uOrigin;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform float uWaveCount;
  uniform float uWaveAmplitude;
  uniform float uWaveSpeed;

  float ripple(vec2 uv, vec2 origin, float progress, float waveCount, float amplitude) {
    float dist = distance(uv, origin);
    float frontPos = progress * 2.5;
    if (dist > frontPos) return 0.0;

    float frequency = waveCount * 4.0;
    float phase = (dist - progress * 1.2) * frequency;
    float wave = sin(phase) * amplitude;

    float distanceDecay = 1.0 - smoothstep(0.0, frontPos * 1.2, dist);
    distanceDecay = pow(distanceDecay, 0.6);

    float timeDecay = 1.0 - smoothstep(0.4, 1.0, progress);
    float edgeSoftness = smoothstep(0.0, 0.15, dist);

    return wave * distanceDecay * timeDecay * edgeSoftness;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    uv.x *= aspect;

    vec2 origin = uOrigin;
    origin.x *= aspect;

    if (uProgress <= 0.001) {
      gl_FragColor = vec4(0.0);
      return;
    }

    float wave1 = ripple(uv, origin, uProgress, uWaveCount, uWaveAmplitude);
    float wave2 = ripple(uv, origin, max(0.0, uProgress - 0.12), uWaveCount * 1.5, uWaveAmplitude * 0.5);

    vec3 color1 = uColor1 * abs(wave1);
    vec3 color2 = uColor2 * abs(wave2);
    vec3 finalColor = color1 + color2;

    float alpha = (abs(wave1) * 0.8 + abs(wave2) * 0.4) * 1.5;
    alpha = clamp(alpha, 0.0, 0.2);

    float fadeIn = smoothstep(0.0, 0.08, uProgress);
    float fadeOut = 1.0 - smoothstep(0.6, 1.0, uProgress);
    alpha *= fadeIn * fadeOut;

    gl_FragColor = vec4(finalColor, alpha);
  }
`;
