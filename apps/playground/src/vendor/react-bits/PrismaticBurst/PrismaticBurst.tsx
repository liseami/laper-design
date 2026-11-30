/**
 * [INPUT]: ogl (Renderer, Program, Mesh, Triangle, Texture) · react · laper-design/utils (createFrameTask) · ./shaders · ./utils
 * [OUTPUT]: PrismaticBurst WebGL prismatic ray burst component + PrismaticBurstProps
 * [POS]: apps/playground/src/vendor/react-bits/PrismaticBurst/PrismaticBurst.tsx — playground-only demo, excluded from the laper-design npm package
 * [SOURCE]: adapted from React Bits "Prismatic Burst" by David Haz — https://reactbits.dev/backgrounds/prismatic-burst
 *           License: MIT + Commons Clause (see ./NOTICE.md). Never re-export from laper-design.
 * [PROTOCOL]: Update this header on change.
 */

import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl';
import { memo, useEffect, useRef } from 'react';
import { createFrameTask } from 'laper-design/utils';
import { fragmentShaderHigh, fragmentShaderNormal, vertexShader } from './shaders';
import { hexToRgb01, toPx } from './utils';

const WEBGL_CONTEXT_ATTRIBUTES: WebGLContextAttributes = {
  alpha: true,
  depth: true,
  stencil: false,
  antialias: false,
  premultipliedAlpha: false,
  preserveDrawingBuffer: false,
  powerPreference: 'default',
};

const DEFAULT_OFFSET = Object.freeze({ x: 0, y: 0 });
const MAX_SMOOTH_DT = 0.1;

function createWebGLCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  try {
    const gl =
      canvas.getContext('webgl2', WEBGL_CONTEXT_ATTRIBUTES) ||
      canvas.getContext('webgl', WEBGL_CONTEXT_ATTRIBUTES);
    return gl ? canvas : null;
  } catch {
    return null;
  }
}

export type PrismaticBurstAnimationType = 'rotate' | 'rotate3d' | 'hover';
export type PrismaticBurstPerformanceMode = 'normal' | 'high';

export interface PrismaticBurstProps {
  intensity?: number;
  speed?: number;
  animationType?: PrismaticBurstAnimationType;
  colors?: readonly string[];
  distort?: number;
  paused?: boolean;
  offset?: { x?: number | string; y?: number | string };
  hoverDampness?: number;
  rayCount?: number;
  mixBlendMode?: string;
  performanceMode?: PrismaticBurstPerformanceMode;
  className?: string;
}

const ANIM_TYPE_MAP: Record<PrismaticBurstAnimationType, number> = {
  rotate: 0,
  rotate3d: 1,
  hover: 2,
};

export const PrismaticBurst = memo(({
  intensity = 2,
  speed = 0.5,
  animationType = 'rotate3d',
  colors,
  distort = 0,
  paused = false,
  offset = DEFAULT_OFFSET,
  hoverDampness = 0,
  rayCount,
  mixBlendMode = 'lighten',
  performanceMode = 'normal',
  className = '',
}: PrismaticBurstProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const programRef = useRef<Program | null>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const mouseTargetRef = useRef<[number, number]>([0.5, 0.5]);
  const mouseSmoothRef = useRef<[number, number]>([0.5, 0.5]);
  const pausedRef = useRef(paused);
  const gradTexRef = useRef<Texture | null>(null);
  const hoverDampRef = useRef(hoverDampness);
  const meshRef = useRef<Mesh | null>(null);
  const triRef = useRef<Triangle | null>(null);
  const frameTaskRef = useRef<ReturnType<typeof createFrameTask> | null>(null);
  const lastTimeRef = useRef(0);
  const offsetX = offset?.x;
  const offsetY = offset?.y;

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) {
      lastTimeRef.current = performance.now();
      frameTaskRef.current?.wake();
    }
  }, [paused]);

  useEffect(() => {
    hoverDampRef.current = hoverDampness;
  }, [hoverDampness]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return undefined;

    const dpr = performanceMode === 'high' ? 0.5 : 1;
    const fragmentShader =
      performanceMode === 'high' ? fragmentShaderHigh : fragmentShaderNormal;

    const canvas = createWebGLCanvas();
    if (!canvas) return undefined;

    let renderer: Renderer;
    try {
      renderer = new Renderer({ canvas, dpr, alpha: true, antialias: false });
    } catch {
      return undefined;
    }
    rendererRef.current = renderer;

    const gl = renderer.gl;
    if (!gl) return undefined;

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    gl.canvas.style.position = 'absolute';
    gl.canvas.style.inset = '0';
    gl.canvas.style.width = '100%';
    gl.canvas.style.height = '100%';
    gl.canvas.style.mixBlendMode =
      mixBlendMode && mixBlendMode !== 'none' ? mixBlendMode : '';
    container.appendChild(gl.canvas);

    const white = new Uint8Array([255, 255, 255, 255]);
    const gradientTex = new Texture(gl, {
      image: white,
      width: 1,
      height: 1,
      generateMipmaps: false,
      flipY: false,
    });

    gradientTex.minFilter = gl.LINEAR;
    gradientTex.magFilter = gl.LINEAR;
    gradientTex.wrapS = gl.CLAMP_TO_EDGE;
    gradientTex.wrapT = gl.CLAMP_TO_EDGE;
    gradTexRef.current = gradientTex;

    const program = new Program(gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      uniforms: {
        uResolution: { value: [1, 1] },
        uTime: { value: 0 },
        uIntensity: { value: 1 },
        uSpeed: { value: 1 },
        uAnimType: { value: 0 },
        uMouse: { value: [0.5, 0.5] },
        uColorCount: { value: 0 },
        uDistort: { value: 0 },
        uOffset: { value: [0, 0] },
        uGradient: { value: gradientTex },
        uNoiseAmount: { value: 0.8 },
        uRayCount: { value: 0 },
      },
    });

    programRef.current = program;

    const triangle = new Triangle(gl);
    const mesh = new Mesh(gl, { geometry: triangle, program });
    triRef.current = triangle;
    meshRef.current = mesh;

    const resize = () => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      renderer.setSize(w, h);
      program.uniforms.uResolution.value = [
        gl.drawingBufferWidth,
        gl.drawingBufferHeight,
      ];
    };

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(resize);
      ro.observe(container);
    } else {
      window.addEventListener('resize', resize);
    }
    resize();

    const onPointer = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const y = (e.clientY - rect.top) / Math.max(rect.height, 1);
      mouseTargetRef.current = [
        Math.min(Math.max(x, 0), 1),
        Math.min(Math.max(y, 0), 1),
      ];
    };
    container.addEventListener('pointermove', onPointer, { passive: true });

    lastTimeRef.current = performance.now();
    let accumTime = 0;

    const frameTask = createFrameTask(
      (now) => {
        if (pausedRef.current) return false;
        const dt = Math.max(0, now - lastTimeRef.current) * 0.001;
        lastTimeRef.current = now;
        accumTime += dt;
        const tau = 0.02 + Math.max(0, Math.min(1, hoverDampRef.current)) * 0.5;
        const alpha = 1 - Math.exp(-Math.min(dt, MAX_SMOOTH_DT) / tau);
        const tgt = mouseTargetRef.current;
        const sm = mouseSmoothRef.current;
        sm[0] += (tgt[0] - sm[0]) * alpha;
        sm[1] += (tgt[1] - sm[1]) * alpha;
        program.uniforms.uMouse.value = sm;
        program.uniforms.uTime.value = accumTime;
        if (meshRef.current) {
          renderer.render({ scene: meshRef.current });
        }
        return true;
      },
      { element: container },
    );
    frameTaskRef.current = frameTask;

    return () => {
      frameTask.dispose();
      frameTaskRef.current = null;
      container.removeEventListener('pointermove', onPointer);
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', resize);
      try {
        if (gl.canvas.parentNode === container) {
          container.removeChild(gl.canvas);
        }
      } catch {
        // Ignore DOM teardown errors
      }
      try {
        triRef.current?.remove();
      } catch {
        // Ignore GL teardown errors
      }
      try {
        programRef.current?.remove();
      } catch {
        // Ignore GL teardown errors
      }
      try {
        if (gradTexRef.current?.texture) {
          gl.deleteTexture(gradTexRef.current.texture);
        }
      } catch {
        // Ignore GL teardown errors
      }
      try {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {
        // Ignore context loss errors
      }
      programRef.current = null;
      rendererRef.current = null;
      gradTexRef.current = null;
      meshRef.current = null;
      triRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [performanceMode]);

  useEffect(() => {
    const canvas = rendererRef.current?.gl?.canvas;
    if (canvas) {
      canvas.style.mixBlendMode =
        mixBlendMode && mixBlendMode !== 'none' ? mixBlendMode : '';
    }
  }, [mixBlendMode]);

  useEffect(() => {
    const program = programRef.current;
    const renderer = rendererRef.current;
    const gradTex = gradTexRef.current;
    if (!program || !renderer || !gradTex) return;

    program.uniforms.uIntensity.value = intensity ?? 1;
    program.uniforms.uSpeed.value = speed ?? 1;
    program.uniforms.uAnimType.value = ANIM_TYPE_MAP[animationType ?? 'rotate'] ?? 0;
    program.uniforms.uDistort.value = typeof distort === 'number' ? distort : 0;

    const ox = toPx(offsetX);
    const oy = toPx(offsetY);
    program.uniforms.uOffset.value = [ox, oy];
    program.uniforms.uRayCount.value = Math.max(0, Math.floor(rayCount ?? 0));

    let count = 0;
    if (Array.isArray(colors) && colors.length > 0) {
      const gl = renderer.gl;
      const capped = colors.slice(0, 64);
      count = capped.length;
      const data = new Uint8Array(count * 4);
      for (let i = 0; i < count; i++) {
        const [r, g, b] = hexToRgb01(capped[i]!);
        data[i * 4 + 0] = Math.round(r * 255);
        data[i * 4 + 1] = Math.round(g * 255);
        data[i * 4 + 2] = Math.round(b * 255);
        data[i * 4 + 3] = 255;
      }
      gradTex.image = data;
      gradTex.width = count;
      gradTex.height = 1;
      gradTex.minFilter = gl.LINEAR;
      gradTex.magFilter = gl.LINEAR;
      gradTex.wrapS = gl.CLAMP_TO_EDGE;
      gradTex.wrapT = gl.CLAMP_TO_EDGE;
      gradTex.flipY = false;
      gradTex.generateMipmaps = false;
      gradTex.format = gl.RGBA;
      gradTex.type = gl.UNSIGNED_BYTE;
      gradTex.needsUpdate = true;
    } else {
      count = 0;
    }
    program.uniforms.uColorCount.value = count;
  }, [intensity, speed, animationType, colors, distort, offsetX, offsetY, rayCount]);

  return (
    <div
      className={`w-full h-full relative overflow-hidden ${className}`}
      ref={containerRef}
    />
  );
});

PrismaticBurst.displayName = 'PrismaticBurst';

export default PrismaticBurst;
