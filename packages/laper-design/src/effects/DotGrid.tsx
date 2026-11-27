/**
 * [INPUT]: react · ../tokens/themeAccent (THEME_ACCENT_CHANGE_EVENT) · ../utils (createFrameTask, isDarkMode, subscribeDarkMode)
 * [OUTPUT]: DotGrid interactive Canvas 2D dot matrix background + DotGridProps + DotGridStore
 * [POS]: packages/laper-design/src/effects/DotGrid.tsx — offscreen single-cell pattern tiling with optional proximity glow
 * [PROTOCOL]: Update this header on change.
 */

'use client';

import React, {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { THEME_ACCENT_CHANGE_EVENT } from '../tokens/themeAccent';
import { createFrameTask, isDarkMode, subscribeDarkMode } from '../utils';

const getServerDarkMode = () => false;

function useIsDarkMode(): boolean {
  return useSyncExternalStore(subscribeDarkMode, isDarkMode, getServerDarkMode);
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Helpers
 * ═══════════════════════════════════════════════════════════════════════════ */
function throttle<Args extends unknown[]>(
  func: (...args: Args) => void,
  limit: number,
): (...args: Args) => void {
  let lastCall = 0;
  return (...args: Args) => {
    const now = performance.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      func(...args);
    }
  };
}

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): RgbColor {
  const m = hex.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
  if (!m) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(m[1]!, 16),
    g: parseInt(m[2]!, 16),
    b: parseInt(m[3]!, 16),
  };
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/* ═══════════════════════════════════════════════════════════════════════════
 * Canonical DotGrid Specification
 * ═══════════════════════════════════════════════════════════════════════════ */
const DOT_GRID_SPEC = Object.freeze({
  DOT_SIZE: 1.5,
  GAP: 12,
  LIGHT_COLOR: '#d5d4d2',
  DARK_COLOR: '#535251',
  ACTIVE_COLOR: '#526c4b',
});

const GRID_LIMITS = {
  MAX_DOTS: 24000,
  MIN_ZOOM_LOD: 0.35,
  MAX_ZOOM_LOD: 2.0,
  PROXIMITY_MIN_ZOOM: 0.5,
  PROXIMITY_DOTS_LIMIT: 3500,
  MIN_DOT_SIZE: 1,
};

const { DOT_SIZE: dotSize, GAP: gap } = DOT_GRID_SPEC;
const fallbackActiveRgb = hexToRgb(DOT_GRID_SPEC.ACTIVE_COLOR);

function readPrimaryRgb(): RgbColor {
  if (typeof document === 'undefined' || typeof getComputedStyle !== 'function') {
    return fallbackActiveRgb;
  }
  const styles = getComputedStyle(document.documentElement);
  const triplet = styles.getPropertyValue('--primary-rgb').trim();
  if (triplet) {
    const parts = triplet.split(/\s+/).map(Number);
    if (parts.length === 3 && parts.every(Number.isFinite)) {
      return { r: parts[0]!, g: parts[1]!, b: parts[2]! };
    }
  }
  const hex = styles.getPropertyValue('--primary').trim();
  if (/^#([a-f\d]{6})$/i.test(hex)) {
    return hexToRgb(hex);
  }
  return fallbackActiveRgb;
}

export interface DotGridViewportState {
  viewport: {
    zoom: number;
  };
}

export type DotGridStore<S extends DotGridViewportState = DotGridViewportState> = <T>(
  selector: (state: S) => T,
) => T;

export interface DotGridProps {
  zoom?: number;
  /** Pointer proximity highlight radius in px. Default 0 runs in static zero-rAF mode. */
  proximity?: number;
  className?: string;
  style?: CSSProperties;
  /** Optional external viewport store selector hook for isolated zoom subscriptions */
  store?: DotGridStore;
}

type DotGridPureProps = Omit<DotGridProps, 'store'>;

const DotGridPure = React.memo(({
  zoom = 1,
  proximity = 0,
  className = '',
  style,
}: DotGridPureProps) => {
  const isDark = useIsDarkMode();
  const baseColor = isDark ? DOT_GRID_SPEC.DARK_COLOR : DOT_GRID_SPEC.LIGHT_COLOR;
  const [activeRgb, setActiveRgb] = useState<RgbColor>(() => readPrimaryRgb());

  useEffect(() => {
    setActiveRgb(readPrimaryRgb());
    if (typeof window === 'undefined') return undefined;
    const handleAccentChange = () => setActiveRgb(readPrimaryRgb());
    window.addEventListener(THEME_ACCENT_CHANGE_EVENT, handleAccentChange);
    return () => {
      window.removeEventListener(THEME_ACCENT_CHANGE_EVENT, handleAccentChange);
    };
  }, [isDark]);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridMetaRef = useRef({
    cols: 0,
    rows: 0,
    cell: 12,
    startX: 0,
    startY: 0,
    dotRadius: 0.75,
  });
  const tileCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const tileCacheKeyRef = useRef('');
  const pointerRef = useRef({ x: 0, y: 0 });
  const zoomRef = useRef(zoom);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const proximityEnabledRef = useRef(true);
  const rebuildRafRef = useRef<number | null>(null);
  const frameTaskRef = useRef<ReturnType<typeof createFrameTask> | null>(null);

  const baseRgb = useMemo(() => hexToRgb(baseColor), [baseColor]);

  const buildGrid = useCallback(() => {
    const wrap = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas || typeof window === 'undefined') return;

    const { width, height } = wrap.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.max(0, Math.round(width * dpr));
    const targetH = Math.max(0, Math.round(height * dpr));

    if (targetW === 0 || targetH === 0) {
      sizeRef.current = { width: 0, height: 0, dpr };
      gridMetaRef.current = {
        cols: 0,
        rows: 0,
        cell: 12,
        startX: 0,
        startY: 0,
        dotRadius: 0.75,
      };
      return;
    }

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    sizeRef.current = { width, height, dpr };

    const effectiveZoom = clamp(
      zoomRef.current,
      GRID_LIMITS.MIN_ZOOM_LOD,
      GRID_LIMITS.MAX_ZOOM_LOD,
    );
    let scaledGap = gap * effectiveZoom;
    const currentDotSize = Math.max(
      GRID_LIMITS.MIN_DOT_SIZE,
      dotSize * effectiveZoom,
    );
    let cols = Math.floor((width + scaledGap) / (currentDotSize + scaledGap));
    let rows = Math.floor((height + scaledGap) / (currentDotSize + scaledGap));
    let cell = currentDotSize + scaledGap;

    const dotCount = cols * rows;
    if (dotCount > GRID_LIMITS.MAX_DOTS) {
      const densityScale = Math.sqrt(dotCount / GRID_LIMITS.MAX_DOTS);
      scaledGap = scaledGap * densityScale;
      cell = currentDotSize + scaledGap;
      cols = Math.floor((width + scaledGap) / cell);
      rows = Math.floor((height + scaledGap) / cell);
    }

    const gridW = cell * cols - scaledGap;
    const gridH = cell * rows - scaledGap;
    const extraX = width - gridW;
    const extraY = height - gridH;
    const startX = extraX / 2 + currentDotSize / 2;
    const startY = extraY / 2 + currentDotSize / 2;
    const dotRadius = currentDotSize / 2;

    gridMetaRef.current = { cols, rows, cell, startX, startY, dotRadius };

    proximityEnabledRef.current =
      proximity > 0 &&
      zoomRef.current >= GRID_LIMITS.PROXIMITY_MIN_ZOOM &&
      cols * rows <= GRID_LIMITS.PROXIMITY_DOTS_LIMIT;
  }, [proximity]);

  const drawDots = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height, dpr } = sizeRef.current;
    const { cols, rows, cell, startX, startY, dotRadius } = gridMetaRef.current;
    if (width <= 0 || height <= 0 || cols <= 0 || rows <= 0 || cell <= 0) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const tilePx = Math.max(4, Math.ceil(cell * dpr));
    const tileKey = `${tilePx}:${dotRadius.toFixed(3)}:${cell.toFixed(3)}:${baseColor}`;
    let tile = tileCanvasRef.current;
    if (!tile) {
      tile = document.createElement('canvas');
      tileCanvasRef.current = tile;
    }
    if (tileCacheKeyRef.current !== tileKey) {
      tile.width = tilePx;
      tile.height = tilePx;
      const tctx = tile.getContext('2d');
      if (tctx) {
        const scaleRatio = tilePx / cell;
        tctx.clearRect(0, 0, tilePx, tilePx);
        tctx.fillStyle = baseColor;
        tctx.beginPath();
        tctx.arc(tilePx * 0.5, tilePx * 0.5, dotRadius * scaleRatio, 0, Math.PI * 2);
        tctx.fill();
      }
      tileCacheKeyRef.current = tileKey;
    }

    const pattern = ctx.createPattern(tile, 'repeat');
    if (pattern) {
      const originX = startX - cell * 0.5;
      const originY = startY - cell * 0.5;
      const invScale = cell / tilePx;
      ctx.save();
      ctx.translate(originX, originY);
      ctx.scale(invScale, invScale);
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, cols * tilePx, rows * tilePx);
      ctx.restore();
    }

    if (!proximityEnabledRef.current) return;

    const { x: px, y: py } = pointerRef.current;
    const proxSq = proximity * proximity;
    const minCol = Math.max(0, Math.floor((px - proximity - startX) / cell));
    const maxCol = Math.min(cols - 1, Math.ceil((px + proximity - startX) / cell));
    const minRow = Math.max(0, Math.floor((py - proximity - startY) / cell));
    const maxRow = Math.min(rows - 1, Math.ceil((py + proximity - startY) / cell));

    const clearPad = Math.min(dotRadius + 1, cell * 0.45);
    for (let row = minRow; row <= maxRow; row += 1) {
      const cy = startY + row * cell;
      const dy = cy - py;
      const dySq = dy * dy;
      for (let col = minCol; col <= maxCol; col += 1) {
        const cx = startX + col * cell;
        const dx = cx - px;
        const dsq = dx * dx + dySq;
        if (dsq > proxSq) continue;
        const t = 1 - Math.sqrt(dsq) / proximity;
        const r = Math.round(baseRgb.r + (activeRgb.r - baseRgb.r) * t);
        const g = Math.round(baseRgb.g + (activeRgb.g - baseRgb.g) * t);
        const b = Math.round(baseRgb.b + (activeRgb.b - baseRgb.b) * t);
        ctx.clearRect(cx - clearPad, cy - clearPad, clearPad * 2, clearPad * 2);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.beginPath();
        ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, [activeRgb, baseColor, baseRgb, proximity]);

  useEffect(() => {
    if (proximity <= 0) {
      drawDots();
      return undefined;
    }
    const task = createFrameTask(
      () => {
        drawDots();
        return false;
      },
      { element: wrapperRef.current },
    );
    frameTaskRef.current = task;
    return () => {
      task.dispose();
      frameTaskRef.current = null;
    };
  }, [proximity, drawDots]);

  const redraw = useCallback(() => {
    if (proximity <= 0) drawDots();
    else frameTaskRef.current?.wake();
  }, [proximity, drawDots]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const rebuild = () => {
      buildGrid();
      redraw();
    };
    rebuild();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(rebuild);
      if (wrapperRef.current) ro.observe(wrapperRef.current);
    } else {
      window.addEventListener('resize', rebuild);
    }
    return () => {
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', rebuild);
    };
  }, [buildGrid, redraw]);

  useEffect(() => {
    zoomRef.current = zoom;
    if (typeof requestAnimationFrame === 'undefined') return undefined;
    if (rebuildRafRef.current !== null) {
      cancelAnimationFrame(rebuildRafRef.current);
    }
    rebuildRafRef.current = requestAnimationFrame(() => {
      buildGrid();
      redraw();
    });
    return () => {
      if (rebuildRafRef.current !== null) {
        cancelAnimationFrame(rebuildRafRef.current);
      }
    };
  }, [zoom, buildGrid, redraw]);

  useEffect(() => {
    if (proximity <= 0 || typeof window === 'undefined') return undefined;

    let wasNear = false;
    const onMove = (e: MouseEvent) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const pr = pointerRef.current;
      pr.x = e.clientX - rect.left;
      pr.y = e.clientY - rect.top;

      if (!proximityEnabledRef.current) return;
      const near =
        pr.x >= -proximity &&
        pr.x <= rect.width + proximity &&
        pr.y >= -proximity &&
        pr.y <= rect.height + proximity;
      if (near || wasNear) frameTaskRef.current?.wake();
      wasNear = near;
    };

    const throttledMove = throttle(onMove, 16);
    window.addEventListener('mousemove', throttledMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', throttledMove);
    };
  }, [proximity]);

  return (
    <section
      className={`flex items-center justify-center h-full w-full relative ${className}`}
      style={style}
    >
      <div ref={wrapperRef} className="w-full h-full relative">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />
      </div>
    </section>
  );
});

DotGridPure.displayName = 'DotGridPure';

interface DotGridStoreBoundProps extends DotGridPureProps {
  store: DotGridStore;
}

const DotGridStoreBound = React.memo(({ store, ...rest }: DotGridStoreBoundProps) => {
  const zoom = store((state) => state.viewport.zoom);
  return <DotGridPure zoom={zoom} {...rest} />;
});

DotGridStoreBound.displayName = 'DotGridStoreBound';

export const DotGrid = ({ store, ...rest }: DotGridProps) => {
  if (store) return <DotGridStoreBound store={store} {...rest} />;
  return <DotGridPure {...rest} />;
};

DotGrid.displayName = 'DotGrid';

export default DotGrid;
