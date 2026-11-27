/**
 * [INPUT]: ogl (Renderer, Program, Mesh, Triangle) · react · ../../utils (createFrameTask) · ./shaders
 * [OUTPUT]: RippleWave OGL WebGL dual-layer ripple wave effect + RippleWaveProps
 * [POS]: packages/laper-design/src/effects/RippleWave/RippleWave.tsx
 * [PROTOCOL]: Update this header on change.
 */

import { Mesh, Program, Renderer, Triangle } from 'ogl';
import { memo, useEffect, useRef } from 'react';
import { createFrameTask } from '../../utils';
import { fragmentShader, vertexShader } from './shaders';

const DEFAULT_ORIGIN: readonly [number, number] = Object.freeze([1.0, 1.0]);

const DEFAULT_CONFIG = {
  duration: 1200,
  waveCount: 3,
  waveAmplitude: 0.15,
};

const hexToRgb01 = (hex: string): [number, number, number] => {
  if (!hex || typeof hex !== 'string') return [0, 0, 0];
  const match = hex.replace('#', '').match(/.{2}/g);
  if (!match || match.length < 3) return [0, 0, 0];
  return [
    parseInt(match[0]!, 16) / 255,
    parseInt(match[1]!, 16) / 255,
    parseInt(match[2]!, 16) / 255,
  ];
};

export interface RippleWaveProps {
  isActive?: boolean;
  duration?: number;
  origin?: readonly [number, number];
  color1?: string;
  color2?: string;
  waveCount?: number;
  waveAmplitude?: number;
  onComplete?: () => void;
  className?: string;
}

export const RippleWave = memo(({
  isActive = false,
  duration = DEFAULT_CONFIG.duration,
  origin = DEFAULT_ORIGIN,
  color1 = '#1a7a55',
  color2 = '#0f4a30',
  waveCount = DEFAULT_CONFIG.waveCount,
  waveAmplitude = DEFAULT_CONFIG.waveAmplitude,
  onComplete,
  className = '',
}: RippleWaveProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const programRef = useRef<Program | null>(null);
  const meshRef = useRef<Mesh | null>(null);
  const frameTaskRef = useRef<ReturnType<typeof createFrameTask> | null>(null);
  const isActiveRef = useRef(isActive);
  const startTimeRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const originX = origin[0] ?? 1.0;
  const originY = origin[1] ?? 1.0;

  useEffect(() => {
    isActiveRef.current = isActive;
    if (isActive) {
      startTimeRef.current = performance.now();
      frameTaskRef.current?.wake();
    }
  }, [isActive]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return undefined;

    let renderer: Renderer;
    try {
      renderer = new Renderer({ dpr: 1, alpha: true, antialias: false });
    } catch {
      return undefined;
    }

    const gl = renderer.gl;
    if (!gl) return undefined;
    rendererRef.current = renderer;

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    gl.canvas.style.position = 'absolute';
    gl.canvas.style.inset = '0';
    gl.canvas.style.width = '100%';
    gl.canvas.style.height = '100%';
    gl.canvas.style.pointerEvents = 'none';
    container.appendChild(gl.canvas);

    const program = new Program(gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      uniforms: {
        uResolution: { value: [1, 1] },
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uOrigin: { value: [originX, originY] },
        uColor1: { value: hexToRgb01(color1) },
        uColor2: { value: hexToRgb01(color2) },
        uWaveCount: { value: waveCount },
        uWaveAmplitude: { value: waveAmplitude },
        uWaveSpeed: { value: 1.0 },
      },
    });
    programRef.current = program;

    const triangle = new Triangle(gl);
    const mesh = new Mesh(gl, { geometry: triangle, program });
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

    const frameTask = createFrameTask(
      (now) => {
        if (!isActiveRef.current || startTimeRef.current === null) {
          return false;
        }

        const elapsed = now - startTimeRef.current;
        const safeDuration = Math.max(1, duration);
        const progress = Math.min(elapsed / safeDuration, 1);

        program.uniforms.uProgress.value = progress;
        program.uniforms.uTime.value = elapsed * 0.001;
        renderer.render({ scene: mesh });

        if (progress >= 1) {
          isActiveRef.current = false;
          startTimeRef.current = null;
          onCompleteRef.current?.();
          return false;
        }

        return true;
      },
      { element: container },
    );
    frameTaskRef.current = frameTask;

    return () => {
      frameTask.dispose();
      frameTaskRef.current = null;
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
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {
        // Ignore context loss errors
      }
      rendererRef.current = null;
      programRef.current = null;
      meshRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duration, originX, originY, waveCount, waveAmplitude]);

  useEffect(() => {
    if (programRef.current) {
      programRef.current.uniforms.uColor1.value = hexToRgb01(color1);
      programRef.current.uniforms.uColor2.value = hexToRgb01(color2);
    }
  }, [color1, color2]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}
      style={{ zIndex: 5 }}
    />
  );
});

RippleWave.displayName = 'RippleWave';

export default RippleWave;
