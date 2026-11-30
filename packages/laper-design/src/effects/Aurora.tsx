/**
 * [INPUT]: ogl (Renderer, Program, Mesh, Color, Triangle) · react hooks
 * [OUTPUT]: Aurora OGL WebGL two-tone aurora background + AuroraProps (graceful WebGL degradation)
 * [POS]: packages/laper-design/src/effects/Aurora.tsx
 * [SOURCE]: 2D simplex noise from ashima/webgl-noise by Ian McEwan, Ashima Arts (MIT) — https://github.com/ashima/webgl-noise
 * [PROTOCOL]: Update this header on change.
 */

import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import { useEffect, useRef } from 'react';

const VERT = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAG = `#version 300 es
precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform float uIntensity;
uniform float uFadeAmount;

out vec4 fragColor;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187, 0.366025403784439,
    -0.577350269189626, 0.024390243902439
  );
  vec2 i = floor(v + dot(v, C.yy));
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
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;

  float noise1 = snoise(vec2(uv.x * 2.0 + uTime * 0.1, uv.y * 2.0 + uTime * 0.15));
  float noise2 = snoise(vec2(uv.x * 3.0 - uTime * 0.08, uv.y * 3.0 - uTime * 0.12));
  float noise3 = snoise(vec2(uv.x * 4.0 + uTime * 0.05, uv.y * 1.5 + uTime * 0.1));

  float combinedNoise = (noise1 * 0.5 + noise2 * 0.3 + noise3 * 0.2);
  float verticalGradient = 1.0 - uv.y;

  float aurora = combinedNoise * verticalGradient * 2.0;
  aurora = smoothstep(0.0, 0.8, aurora);

  vec3 color = mix(uColor1, uColor2, uv.x + combinedNoise * 0.3);
  vec3 finalColor = color * aurora * uIntensity * uFadeAmount;

  float alpha = aurora * 0.3 * uFadeAmount;
  fragColor = vec4(finalColor, alpha);
}
`;

export interface AuroraProps {
  isActive?: boolean;
  color1?: string;
  color2?: string;
  intensity?: number;
  fadeInTime?: number;
  fadeOutTime?: number;
  className?: string;
}

export function Aurora({
  isActive = true,
  color1 = '#0FA958',
  color2 = '#2D6A4F',
  intensity = 1.0,
  fadeInTime = 1.0,
  fadeOutTime = 1.0,
  className = '',
}: AuroraProps) {
  const propsRef = useRef({ color1, color2, intensity });
  propsRef.current = { color1, color2, intensity };

  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const animationIdRef = useRef<number>(0);
  const fadeRef = useRef(0);
  const fadeTargetRef = useRef(isActive ? 1.0 : 0.0);
  const programRef = useRef<Program | null>(null);

  useEffect(() => {
    fadeTargetRef.current = isActive ? 1.0 : 0.0;
  }, [isActive]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return undefined;

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        alpha: true,
        premultipliedAlpha: false,
        antialias: false,
        preserveDrawingBuffer: false,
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

    function resize() {
      if (!container) return;
      const width = container.offsetWidth;
      const height = container.offsetHeight;
      renderer.setSize(width, height);
      if (programRef.current) {
        programRef.current.uniforms.uResolution.value = [width, height];
      }
    }

    const geometry = new Triangle(gl);
    if (geometry.attributes.uv) {
      delete geometry.attributes.uv;
    }

    let lastColor1 = propsRef.current.color1;
    let lastColor2 = propsRef.current.color2;
    const c1 = new Color(lastColor1);
    const c2 = new Color(lastColor2);

    const program = new Program(gl, {
      vertex: VERT,
      fragment: FRAG,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: [container.offsetWidth, container.offsetHeight] },
        uColor1: { value: [c1.r, c1.g, c1.b] },
        uColor2: { value: [c2.r, c2.g, c2.b] },
        uIntensity: { value: propsRef.current.intensity },
        uFadeAmount: { value: fadeRef.current },
      },
    });

    programRef.current = program;
    const mesh = new Mesh(gl, { geometry, program });
    container.appendChild(gl.canvas);

    const startTime = performance.now();
    let lastTime = startTime;

    const update = () => {
      animationIdRef.current = requestAnimationFrame(update);

      const currentTime = performance.now();
      const deltaTime = (currentTime - lastTime) * 0.001;
      lastTime = currentTime;

      const time = (currentTime - startTime) * 0.001;
      program.uniforms.uTime.value = time;

      const fadeSpeed =
        fadeTargetRef.current > fadeRef.current
          ? 1.0 / Math.max(0.001, fadeInTime)
          : 1.0 / Math.max(0.001, fadeOutTime);

      const fadeDiff = fadeTargetRef.current - fadeRef.current;
      if (Math.abs(fadeDiff) > 0.001) {
        fadeRef.current += fadeDiff * fadeSpeed * deltaTime;
        fadeRef.current = Math.max(0, Math.min(1, fadeRef.current));
      }

      program.uniforms.uFadeAmount.value = fadeRef.current;

      const props = propsRef.current;
      program.uniforms.uIntensity.value = props.intensity;

      if (props.color1 !== lastColor1) {
        lastColor1 = props.color1;
        c1.set(lastColor1);
        program.uniforms.uColor1.value = [c1.r, c1.g, c1.b];
      }
      if (props.color2 !== lastColor2) {
        lastColor2 = props.color2;
        c2.set(lastColor2);
        program.uniforms.uColor2.value = [c2.r, c2.g, c2.b];
      }

      renderer.render({ scene: mesh });
    };

    resize();
    window.addEventListener('resize', resize);
    animationIdRef.current = requestAnimationFrame(update);

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
        animationIdRef.current = 0;
      }
      window.removeEventListener('resize', resize);
      if (gl.canvas.parentNode === container) {
        container.removeChild(gl.canvas);
      }
      try {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {
        // Ignore context loss errors on teardown
      }
      rendererRef.current = null;
      programRef.current = null;
    };
  }, [fadeInTime, fadeOutTime]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 pointer-events-none ${className}`}
    />
  );
}

export default Aurora;
