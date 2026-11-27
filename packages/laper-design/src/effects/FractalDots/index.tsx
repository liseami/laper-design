/**
 * [INPUT]: react · ../../utils (isAppVisible, subscribeAppVisibility, isDarkMode, subscribeDarkMode) · ./engine · ./workerSource
 * [OUTPUT]: FractalDots WebGL Newton fractal dot-matrix layer + FractalDotsProps + createFractalDotsEngine
 * [POS]: packages/laper-design/src/effects/FractalDots/index.tsx — inline Blob Worker + OffscreenCanvas with main-thread fallback
 * [PROTOCOL]: Update this header on change.
 */

import { memo, useEffect, useRef } from 'react';
import {
  isAppVisible,
  isDarkMode,
  subscribeAppVisibility,
  subscribeDarkMode,
} from '../../utils';
import {
  createFractalDotsEngine,
  type FractalDotsEngine,
  type RgbTuple,
} from './engine';
import { FRACTAL_DOTS_WORKER_SOURCE } from './workerSource';

export { createFractalDotsEngine, type FractalDotsEngine, type RgbTuple };

const MAX_DPR = 2;
const FALLBACK_RGB: RgbTuple = [0.45, 0.45, 0.45];
const DARK_LIFT = 0.3;

let swatch: CanvasRenderingContext2D | null | undefined;

function resolveTint(el: HTMLElement, tint: string): RgbTuple {
  el.style.color = tint;
  const computed = getComputedStyle(el).color;
  let rgb: RgbTuple = [...FALLBACK_RGB];
  const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/.exec(computed);
  if (m) {
    rgb = [Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255];
  } else {
    if (swatch === undefined) {
      swatch = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    }
    if (swatch) {
      swatch.clearRect(0, 0, 1, 1);
      swatch.fillStyle = computed;
      swatch.fillRect(0, 0, 1, 1);
      const [r = 115, g = 115, b = 115] = swatch.getImageData(0, 0, 1, 1).data;
      rgb = [r / 255, g / 255, b / 255];
    }
  }
  if (isDarkMode()) {
    rgb = [
      rgb[0] + (1 - rgb[0]) * DARK_LIFT,
      rgb[1] + (1 - rgb[1]) * DARK_LIFT,
      rgb[2] + (1 - rgb[2]) * DARK_LIFT,
    ];
  }
  return rgb;
}

function attachCanvas(container: HTMLElement): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    display: 'block',
  });
  container.appendChild(canvas);
  return canvas;
}

function mountMainThread(container: HTMLElement): FractalDotsEngine | null {
  const canvas = attachCanvas(container);
  const engine = createFractalDotsEngine(canvas);
  if (!engine) {
    canvas.remove();
    return null;
  }
  return {
    ...engine,
    dispose() {
      engine.dispose();
      canvas.remove();
    },
  };
}

/**
 * Spawns an inline Blob Worker backed by OffscreenCanvas so published ESM bundles
 * never rely on external asset URLs. Automatically falls back to the main thread
 * if Blob workers, CSP, or OffscreenCanvas WebGL are unavailable.
 */
function mountBlobWorker(
  container: HTMLElement,
  onFail: () => void,
): FractalDotsEngine | null {
  if (
    typeof Worker === 'undefined' ||
    typeof Blob === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof URL.createObjectURL !== 'function' ||
    typeof HTMLCanvasElement === 'undefined' ||
    !('transferControlToOffscreen' in HTMLCanvasElement.prototype)
  ) {
    return null;
  }

  const canvas = attachCanvas(container);
  let worker: Worker | null = null;
  let blobUrl: string | null = null;

  const revokeUrl = () => {
    if (blobUrl) {
      URL.revokeObjectURL(blobUrl);
      blobUrl = null;
    }
  };

  try {
    const offscreen = canvas.transferControlToOffscreen();
    const blob = new Blob([FRACTAL_DOTS_WORKER_SOURCE], { type: 'text/javascript' });
    blobUrl = URL.createObjectURL(blob);
    worker = new Worker(blobUrl, { name: 'laper-fractal-dots' });
    worker.postMessage({ type: 'init', canvas: offscreen }, [offscreen]);
  } catch {
    worker?.terminate();
    revokeUrl();
    canvas.remove();
    return null;
  }

  let failed = false;
  const fail = () => {
    if (failed) return;
    failed = true;
    revokeUrl();
    onFail();
  };

  worker.onmessage = (event: MessageEvent<{ type?: string }>) => {
    if (event.data?.type === 'unsupported') fail();
  };
  worker.onerror = fail;

  const activeWorker = worker;
  const post = (message: Record<string, unknown>) => activeWorker.postMessage(message);

  return {
    resize: (width, height, dpr) => post({ type: 'resize', width, height, dpr }),
    tint: (rgb) => post({ type: 'tint', rgb }),
    run: (on) => post({ type: 'run', on }),
    dispose() {
      if (failed) activeWorker.terminate();
      else post({ type: 'dispose' });
      failed = true;
      revokeUrl();
      canvas.remove();
    },
  };
}

export interface FractalDotsProps {
  tint?: string;
  animated?: boolean;
  className?: string;
}

export const FractalDots = memo(function FractalDots({
  tint = 'var(--muted-foreground)',
  animated = true,
  className = '',
}: FractalDotsProps) {
  const box = useRef<HTMLDivElement | null>(null);
  const live = useRef({ tint, animated });
  live.current = { tint, animated };
  const api = useRef<{ retint: () => void; sync: () => void } | null>(null);

  useEffect(() => {
    const container = box.current;
    if (!container || typeof window === 'undefined') return undefined;

    const motionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    const sent: {
      size: [number, number, number] | null;
      rgb: RgbTuple | null;
      on: boolean;
    } = { size: null, rgb: null, on: false };

    let visible = true;
    let disposed = false;
    let backend: FractalDotsEngine | null = null;

    const fallBack = () => {
      if (disposed) return;
      backend?.dispose();
      backend = mountMainThread(container);
      if (!backend) return;
      if (sent.size) backend.resize(...sent.size);
      if (sent.rgb) backend.tint(sent.rgb);
      backend.run(sent.on);
    };

    backend = mountBlobWorker(container, fallBack) ?? mountMainThread(container);
    if (!backend) return undefined;

    const retint = () => {
      sent.rgb = resolveTint(container, live.current.tint);
      backend?.tint(sent.rgb);
    };
    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      sent.size = [w, h, Math.min(window.devicePixelRatio || 1, MAX_DPR)];
      backend?.resize(...sent.size);
    };
    const sync = () => {
      const on =
        live.current.animated && !(motionQuery?.matches ?? false) && visible && isAppVisible();
      if (on === sent.on) return;
      sent.on = on;
      backend?.run(on);
    };

    retint();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(resize);
      ro.observe(container);
    } else {
      window.addEventListener('resize', resize);
    }
    resize();

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(([entry]) => {
        visible = !!entry?.isIntersecting;
        sync();
      });
      io.observe(container);
    }

    const unsubscribeVisibility = subscribeAppVisibility(sync);
    motionQuery?.addEventListener('change', sync);
    const unsubscribeDark = subscribeDarkMode(retint);
    api.current = { retint, sync };
    sync();

    return () => {
      disposed = true;
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', resize);
      io?.disconnect();
      unsubscribeDark();
      unsubscribeVisibility();
      motionQuery?.removeEventListener('change', sync);
      api.current = null;
      backend?.dispose();
      backend = null;
    };
  }, []);

  useEffect(() => {
    const a = api.current;
    if (!a) return;
    a.retint();
    a.sync();
  }, [tint, animated]);

  return (
    <div
      ref={box}
      aria-hidden="true"
      className={`pointer-events-none relative overflow-hidden ${className}`}
    />
  );
});

export default FractalDots;
