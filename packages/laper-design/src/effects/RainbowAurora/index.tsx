/**
 * [INPUT]: ogl (Renderer, Program, Mesh, Color, Triangle) · react · ../../utils (createFrameTask)
 * [OUTPUT]: RainbowAurora OGL multi-stop aurora wave component + RainbowAuroraProps
 * [POS]: packages/laper-design/src/effects/RainbowAurora/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import { memo, useCallback, useEffect, useRef } from 'react';
import { createFrameTask } from '../../utils';

const DEFAULT_COLOR_STOPS: readonly [string, string, string] = Object.freeze([
  '#0FA958',
  '#2D6A4F',
  '#0FA958',
]);

const VERT = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;

uniform float uTime;
uniform float uAmplitude;
uniform vec3 uColorStops[3];
uniform vec2 uResolution;
uniform float uBlend;
uniform float uIntensity;
uniform float uFadeAmount;

out vec4 fragColor;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v){
  const vec4 C = vec4(
    0.211324865405187, 0.366025403784439,
    -0.577350269189626, 0.024390243902439
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);

  vec3 p = permute(
    permute(i.y + vec3(0.0, i1.y, 1.0))
    + i.x + vec3(0.0, i1.x, 1.0)
  );

  vec3 m = max(
    0.5 - vec3(
      dot(x0, x0),
      dot(x12.xy, x12.xy),
      dot(x12.zw, x12.zw)
    ),
    0.0
  );
  m = m * m;
  m = m * m;

  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);

  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

struct ColorStop {
  vec3 color;
  float position;
};

#define COLOR_RAMP(colors, factor, finalColor) {              \
  int index = 0;                                              \
  for (int i = 0; i < 2; i++) {                               \
    ColorStop currentColor = colors[i];                       \
    bool isInBetween = currentColor.position <= factor;       \
    index = int(mix(float(index), float(i), float(isInBetween))); \
  }                                                           \
  ColorStop currentColor = colors[index];                     \
  ColorStop nextColor = colors[index + 1];                    \
  float range = nextColor.position - currentColor.position;   \
  float lerpFactor = (factor - currentColor.position) / range; \
  finalColor = mix(currentColor.color, nextColor.color, lerpFactor); \
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;

  ColorStop colors[3];
  colors[0] = ColorStop(uColorStops[0], 0.0);
  colors[1] = ColorStop(uColorStops[1], 0.5);
  colors[2] = ColorStop(uColorStops[2], 1.0);

  vec3 rampColor;
  COLOR_RAMP(colors, uv.x, rampColor);

  float noise1 = snoise(vec2(uv.x * 2.0 + uTime * 0.55, uTime * 0.45)) * uAmplitude;
  float noise2 = snoise(vec2(uv.x * 5.0 - uTime * 0.5, uTime * 0.35)) * uAmplitude * 0.8;
  float noise3 = snoise(vec2(uv.x * 10.0 + uTime * 0.9, uTime * 0.7)) * uAmplitude * 0.35;
  float noise = noise1 + noise2 + noise3;

  float yFade = 1.0 - uv.y;
  float bottomIntensity = pow(yFade, 1.5);

  float aurora = bottomIntensity * 3.5 + noise * bottomIntensity * 1.0;
  float intensity = smoothstep(0.0, uBlend, aurora);
  intensity = pow(intensity, 0.8);

  vec3 auroraColor = rampColor * intensity * uIntensity * uFadeAmount;

  if (uv.y < 0.25) {
    float extraGlow = pow((0.25 - uv.y) / 0.25, 2.0);
    auroraColor += rampColor * extraGlow * 2.0 * uFadeAmount;
  }
  if (uv.y < 0.45) {
    float midGlow = (0.45 - uv.y) / 0.45;
    auroraColor += rampColor * midGlow * 0.3 * uFadeAmount;
  }

  float flow = sin(uTime * 3.6 + uv.x * 3.0) * 0.45
             + sin(uTime * 5.0 + uv.x * 6.0) * 0.15
             + 0.55;
  auroraColor *= mix(1.0, flow, bottomIntensity * 0.65);

  float alpha = intensity * uFadeAmount;
  if (uv.y > 0.35) {
    alpha *= pow(1.0 - (uv.y - 0.35) / 0.65, 2.5);
  }
  alpha = min(alpha * 1.5, 1.0);

  auroraColor = clamp(auroraColor, vec3(0.0), vec3(1.0));

  fragColor = vec4(auroraColor, alpha);
}
`;

const toColorArray = (stops: readonly string[]): Array<[number, number, number]> => {
  const normalized = [
    stops[0] ?? DEFAULT_COLOR_STOPS[0],
    stops[1] ?? stops[0] ?? DEFAULT_COLOR_STOPS[1],
    stops[2] ?? stops[1] ?? stops[0] ?? DEFAULT_COLOR_STOPS[2],
  ];
  return normalized.map((hex) => {
    const color = new Color(hex);
    return [color.r, color.g, color.b];
  });
};

export interface RainbowAuroraProps {
  isActive?: boolean;
  colorStops?: readonly string[];
  amplitude?: number;
  blend?: number;
  intensity?: number;
  fadeInTime?: number;
  fadeOutTime?: number;
  suspended?: boolean;
  className?: string;
}

function RainbowAuroraInner({
  isActive = false,
  colorStops = DEFAULT_COLOR_STOPS,
  amplitude = 3.0,
  blend = 4.0,
  intensity = 5.0,
  fadeInTime = 0.6,
  fadeOutTime = 0.8,
  suspended = false,
  className = '',
}: RainbowAuroraProps) {
  const colorStopsRef = useRef<Array<[number, number, number]>>(toColorArray(colorStops));
  const uniformsRef = useRef({
    amplitude,
    blend,
    intensity,
  });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const frameTaskRef = useRef<ReturnType<typeof createFrameTask> | null>(null);
  const sleepingRef = useRef(true);
  const suspendedRef = useRef(suspended);
  const fadeRef = useRef(0);
  const fadeTargetRef = useRef(isActive ? 1.0 : 0.0);
  const programRef = useRef<Program | null>(null);
  const meshRef = useRef<Mesh | null>(null);
  const startTimeRef = useRef(0);
  const lastTimeRef = useRef(0);

  const ensureAnimation = useCallback(() => {
    const task = frameTaskRef.current;
    if (!task) return;
    if (sleepingRef.current) {
      const now = performance.now();
      if (!startTimeRef.current) {
        startTimeRef.current = now;
      }
      lastTimeRef.current = now;
      sleepingRef.current = false;
    }
    task.wake();
  }, []);

  useEffect(() => {
    fadeTargetRef.current = isActive ? 1.0 : 0.0;
    if (isActive || fadeRef.current > 0) {
      ensureAnimation();
    }
  }, [isActive, ensureAnimation]);

  useEffect(() => {
    suspendedRef.current = suspended;
    if (!suspended) ensureAnimation();
  }, [suspended, ensureAnimation]);

  useEffect(() => {
    uniformsRef.current = {
      amplitude,
      blend,
      intensity,
    };
    if (programRef.current) {
      programRef.current.uniforms.uAmplitude.value = amplitude;
      programRef.current.uniforms.uBlend.value = blend;
      if (programRef.current.uniforms.uIntensity) {
        programRef.current.uniforms.uIntensity.value = intensity;
      }
    }
    ensureAnimation();
  }, [amplitude, blend, intensity, ensureAnimation]);

  useEffect(() => {
    colorStopsRef.current = toColorArray(colorStops);
    if (programRef.current) {
      programRef.current.uniforms.uColorStops.value = colorStopsRef.current;
    }
    ensureAnimation();
  }, [colorStops, ensureAnimation]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return undefined;

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        alpha: true,
        premultipliedAlpha: false,
        antialias: true,
      });
    } catch {
      return undefined;
    }

    const gl = renderer.gl;
    if (!gl) return undefined;
    rendererRef.current = renderer;

    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.canvas.style.backgroundColor = 'transparent';
    gl.canvas.style.isolation = 'isolate';

    const resize = () => {
      if (!container) return;
      const width = container.offsetWidth;
      const height = container.offsetHeight;
      renderer.setSize(width, height);
      if (programRef.current) {
        programRef.current.uniforms.uResolution.value = [width, height];
      }
    };

    const geometry = new Triangle(gl);
    if (geometry.attributes.uv) {
      delete geometry.attributes.uv;
    }

    const program = new Program(gl, {
      vertex: VERT,
      fragment: FRAG,
      uniforms: {
        uTime: { value: 0 },
        uAmplitude: { value: uniformsRef.current.amplitude },
        uColorStops: { value: colorStopsRef.current },
        uResolution: { value: [container.offsetWidth, container.offsetHeight] },
        uBlend: { value: uniformsRef.current.blend },
        uIntensity: { value: uniformsRef.current.intensity },
        uFadeAmount: { value: fadeRef.current },
      },
    });

    programRef.current = program;
    const mesh = new Mesh(gl, { geometry, program });
    meshRef.current = mesh;
    container.appendChild(gl.canvas);

    startTimeRef.current = 0;
    lastTimeRef.current = 0;

    const update = () => {
      if (suspendedRef.current) {
        fadeRef.current = fadeTargetRef.current;
        sleepingRef.current = true;
        return false;
      }
      const currentTime = performance.now();
      if (!startTimeRef.current) {
        startTimeRef.current = currentTime;
      }
      if (!lastTimeRef.current) {
        lastTimeRef.current = currentTime;
      }

      const deltaTime = (currentTime - lastTimeRef.current) * 0.001;
      lastTimeRef.current = currentTime;
      const time = (currentTime - startTimeRef.current) * 0.001;
      program.uniforms.uTime.value = time;

      const fadeSpeed =
        fadeTargetRef.current > fadeRef.current
          ? 1.0 / Math.max(0.001, fadeInTime)
          : 1.0 / Math.max(0.001, fadeOutTime);
      const fadeDiff = fadeTargetRef.current - fadeRef.current;

      if (Math.abs(fadeDiff) > 0.001) {
        const directionMultiplier = fadeTargetRef.current > fadeRef.current ? 2.0 : 1.0;
        fadeRef.current += fadeDiff * fadeSpeed * deltaTime * directionMultiplier;
        fadeRef.current = Math.max(0, Math.min(1, fadeRef.current));
      } else {
        fadeRef.current = fadeTargetRef.current;
      }

      program.uniforms.uFadeAmount.value = fadeRef.current;

      const uniforms = uniformsRef.current;
      if (program.uniforms.uAmplitude.value !== uniforms.amplitude) {
        program.uniforms.uAmplitude.value = uniforms.amplitude;
      }
      if (program.uniforms.uBlend.value !== uniforms.blend) {
        program.uniforms.uBlend.value = uniforms.blend;
      }
      if (
        program.uniforms.uIntensity &&
        program.uniforms.uIntensity.value !== uniforms.intensity
      ) {
        program.uniforms.uIntensity.value = uniforms.intensity;
      }
      program.uniforms.uColorStops.value = colorStopsRef.current;

      renderer.render({ scene: mesh });

      const shouldContinue =
        fadeTargetRef.current > 0.001 || fadeRef.current > 0.001;

      if (!shouldContinue) sleepingRef.current = true;
      return shouldContinue;
    };

    resize();
    window.addEventListener('resize', resize);
    sleepingRef.current = false;
    const frameTask = createFrameTask(update, { element: container });
    frameTaskRef.current = frameTask;

    return () => {
      frameTask.dispose();
      frameTaskRef.current = null;
      sleepingRef.current = true;
      window.removeEventListener('resize', resize);
      if (gl.canvas.parentNode === container) {
        container.removeChild(gl.canvas);
      }
      try {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {
        // Ignore context loss errors
      }
      rendererRef.current = null;
      programRef.current = null;
      meshRef.current = null;
      startTimeRef.current = 0;
      lastTimeRef.current = 0;
    };
  }, [ensureAnimation, fadeInTime, fadeOutTime]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 pointer-events-none ${className}`}
    />
  );
}

export const RainbowAurora = memo(RainbowAuroraInner);
RainbowAurora.displayName = 'RainbowAurora';

export default RainbowAurora;
