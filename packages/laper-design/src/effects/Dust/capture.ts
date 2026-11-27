/**
 * [INPUT]: modern-screenshot (lazy-loaded) · ./gl (DustPiece, dustMaxTexture)
 * [OUTPUT]: freeze · rasterize · warmCapture · Frozen · FrozenSet
 * [POS]: packages/laper-design/src/effects/Dust/capture.ts — synchronous DOM freeze + offscreen atlas rasterizer
 * [PROTOCOL]: Update this header on change.
 */

import type * as ModernScreenshot from 'modern-screenshot';
import type { Context } from 'modern-screenshot';
import { dustMaxTexture, type DustPiece } from './gl';

const GAP = 2;
const MAX_ATLAS_SCALE = 1.5;

const INHERITED = [
  'color',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'font-stretch',
  'font-feature-settings',
  'font-variation-settings',
  'line-height',
  'letter-spacing',
  'word-spacing',
  'text-align',
  'text-transform',
  'white-space',
  'word-break',
  'overflow-wrap',
  'direction',
  '-webkit-font-smoothing',
  'text-rendering',
];

const PAINTED = [
  'display', 'position', 'top', 'right', 'bottom', 'left', 'z-index', 'box-sizing', 'float',
  'width', 'height', 'min-width', 'min-height', 'max-width', 'max-height', 'aspect-ratio',
  'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
  'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
  'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style',
  'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
  'border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius',
  'corner-top-left-shape', 'corner-top-right-shape', 'corner-bottom-right-shape', 'corner-bottom-left-shape',
  'overflow-x', 'overflow-y', 'flex-direction', 'flex-wrap', 'flex-grow', 'flex-shrink', 'flex-basis', 'order',
  'justify-content', 'justify-items', 'justify-self', 'align-items', 'align-self', 'align-content', 'row-gap', 'column-gap',
  'grid-template-columns', 'grid-template-rows', 'grid-column-start', 'grid-column-end', 'grid-row-start', 'grid-row-end', 'grid-auto-flow',
  'color', 'background-color', 'background-image', 'background-size', 'background-position-x', 'background-position-y', 'background-repeat', 'background-clip', 'background-origin',
  'opacity', 'visibility', 'box-shadow', 'transform', 'transform-origin', 'translate', 'rotate', 'scale', 'filter', 'backdrop-filter', 'clip-path',
  'mask-image', 'mask-size', 'mask-position', 'mask-repeat', 'mask-mode', 'mix-blend-mode', 'isolation', 'outline-width', 'outline-style', 'outline-color', 'outline-offset',
  'font-family', 'font-size', 'font-weight', 'font-style', 'font-stretch', 'font-variant-numeric', 'font-feature-settings', 'font-variation-settings', 'font-kerning',
  'line-height', 'letter-spacing', 'word-spacing', 'text-align', 'text-indent', 'text-transform', 'text-overflow', 'text-shadow', 'text-wrap-mode', 'text-wrap-style',
  'text-decoration-line', 'text-decoration-color', 'text-decoration-style', 'text-decoration-thickness', 'text-underline-offset',
  'white-space-collapse', 'word-break', 'overflow-wrap', 'line-break', 'hyphens', 'vertical-align', 'direction', 'unicode-bidi',
  '-webkit-line-clamp', '-webkit-box-orient', '-webkit-text-fill-color', '-webkit-font-smoothing', 'text-rendering', 'list-style-type', 'object-fit', 'object-position',
  'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-miterlimit',
  'stop-color', 'stop-opacity', 'flood-color', 'flood-opacity', 'lighting-color', 'clip-rule', 'color-interpolation-filters', 'paint-order', 'shape-rendering', 'vector-effect',
  'x', 'y', 'cx', 'cy', 'r', 'rx', 'ry',
];

export interface Frozen {
  shown: HTMLElement;
  rect: { x: number; y: number; w: number; h: number };
}

export interface FrozenSet {
  pieces: Frozen[];
  sheet: HTMLElement;
  width: number;
  height: number;
}

interface SnapshotRead {
  el: HTMLElement;
  rect: { x: number; y: number; w: number; h: number };
  naturalW: number;
  naturalH: number;
  inherited: Array<[string, string]>;
  vars: Array<[string, string]>;
}

function customProps(el: HTMLElement, host: HTMLElement): Array<[string, string]> {
  const out = new Map<string, string>();
  for (let n: HTMLElement | null = el; n && n !== host; n = n.parentElement) {
    for (let i = 0; i < n.style.length; i++) {
      const name = n.style.item(i);
      if (name.startsWith('--') && !out.has(name)) {
        out.set(name, n.style.getPropertyValue(name));
      }
    }
  }
  return [...out];
}

function copyCanvasBitmaps(srcRoot: HTMLElement, dstRoot: HTMLElement): void {
  const from = srcRoot.querySelectorAll('canvas');
  if (!from.length) return;
  dstRoot.querySelectorAll('canvas').forEach((c, i) => {
    const src = from[i];
    if (!src || !src.width || !src.height) return;
    c.width = src.width;
    c.height = src.height;
    try {
      c.getContext('2d')?.drawImage(src, 0, 0);
    } catch {
      // Cross-origin or WebGL canvas: leave blank
    }
  });
}

function buildFreezePair(snap: SnapshotRead): { shown: HTMLElement; copy: HTMLElement } {
  const { el, rect, naturalW, naturalH, inherited, vars } = snap;
  const shown = el.cloneNode(true) as HTMLElement;
  for (const [p, v] of inherited) shown.style.setProperty(p, v);
  for (const [k, v] of vars) shown.style.setProperty(k, v);
  Object.assign(shown.style, {
    position: 'absolute',
    inset: 'auto',
    margin: '0',
    width: `${rect.w}px`,
    height: `${rect.h}px`,
    transform: 'none',
    translate: 'none',
    transition: 'none',
    animation: 'none',
  });

  const sx = naturalW ? rect.w / naturalW : 1;
  const sy = naturalH ? rect.h / naturalH : 1;
  if (Math.abs(sx - 1) > 0.01 || Math.abs(sy - 1) > 0.01) {
    Object.assign(shown.style, {
      width: `${naturalW}px`,
      height: `${naturalH}px`,
      transform: `scale(${sx}, ${sy})`,
      transformOrigin: '0 0',
    });
  }

  const fields = el.querySelectorAll('textarea, input');
  if (fields.length) {
    shown.querySelectorAll('textarea, input').forEach((c, i) => {
      const src = fields[i] as HTMLTextAreaElement | HTMLInputElement | undefined;
      if (!src) return;
      if (c instanceof HTMLTextAreaElement) c.textContent = src.value;
      else c.setAttribute('value', src.value);
    });
  }
  shown.querySelectorAll('img').forEach((img) => img.setAttribute('loading', 'eager'));

  const copy = shown.cloneNode(true) as HTMLElement;
  copyCanvasBitmaps(el, shown);
  copyCanvasBitmaps(el, copy);
  return { shown, copy };
}

export function freeze(elements: HTMLElement[], layer: HTMLElement, host: HTMLElement): FrozenSet {
  const origin = layer.getBoundingClientRect();
  const snapshots: SnapshotRead[] = elements.map((el) => {
    const r = el.getBoundingClientRect();
    const computed = getComputedStyle(el);
    const inherited: Array<[string, string]> = INHERITED.map((p) => [
      p,
      computed.getPropertyValue(p),
    ]);
    return {
      el,
      rect: { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height },
      naturalW: el.offsetWidth,
      naturalH: el.offsetHeight,
      inherited,
      vars: customProps(el, host),
    };
  });

  const sheet = document.createElement('div');
  sheet.setAttribute('aria-hidden', 'true');
  Object.assign(sheet.style, {
    position: 'fixed',
    left: '-100000px',
    top: '0',
    pointerEvents: 'none',
    contain: 'layout paint',
  });
  const shownFrag = document.createDocumentFragment();
  const sheetFrag = document.createDocumentFragment();

  let y = 0;
  let width = 0;
  const pieces = snapshots.map((snap) => {
    const { shown, copy } = buildFreezePair(snap);
    Object.assign(shown.style, { left: `${snap.rect.x}px`, top: `${snap.rect.y}px` });
    Object.assign(copy.style, { left: '0', top: `${y}px` });
    shownFrag.append(shown);
    sheetFrag.append(copy);
    y += Math.ceil(snap.rect.h) + GAP;
    width = Math.max(width, Math.ceil(snap.rect.w));
    return { shown, rect: snap.rect };
  });

  sheet.append(sheetFrag);
  Object.assign(sheet.style, { width: `${width}px`, height: `${Math.max(1, y)}px` });
  layer.append(shownFrag, sheet);
  return { pieces, sheet, width, height: Math.max(1, y) };
}

type Shot = typeof ModernScreenshot;
let lib: Promise<Shot> | null = null;

interface Shared {
  ctx: Context<HTMLElement>;
  seed: HTMLElement;
}
let shared: Promise<Shared> | null = null;

const IDLE_MS = 30_000;
let queue: Promise<unknown> = Promise.resolve();
let pending = 0;
let reaper: ReturnType<typeof setTimeout> | undefined;

const loadLib = () => (lib ??= import('modern-screenshot'));

function contextFor(scale: number): Promise<Shared> {
  shared ??= loadLib().then(async ({ createContext }) => {
    const seed = document.createElement('div');
    const ctx = await createContext(seed, {
      scale,
      backgroundColor: null,
      drawImageInterval: 16,
      includeStyleProperties: PAINTED,
      timeout: 3_000,
      features: { restoreScrollPosition: false },
    });
    return { ctx, seed };
  });
  return shared;
}

function reap(): void {
  reaper = undefined;
  const dead = shared;
  shared = null;
  if (!dead || !lib) return;
  void Promise.all([lib, dead])
    .then(([{ destroyContext }, { ctx }]) => destroyContext(ctx))
    .catch(() => undefined);
}

export function warmCapture(host: HTMLElement): void {
  const probe = document.createElement('span');
  probe.textContent = 'Dust';
  Object.assign(probe.style, { position: 'fixed', left: '-100000px', top: '0' });
  host.append(probe);
  void rasterizeRoot(probe, probe.offsetWidth || 1, probe.offsetHeight || 1, 1)
    .catch(() => null)
    .finally(() => probe.remove());
}

async function shoot(
  root: HTMLElement,
  width: number,
  height: number,
  scale: number,
): Promise<HTMLCanvasElement> {
  const [{ domToCanvas }, { ctx, seed }] = await Promise.all([loadLib(), contextFor(scale)]);
  Object.assign(ctx, {
    node: root,
    width,
    height,
    scale,
    ownerDocument: root.ownerDocument,
    ownerWindow: root.ownerDocument.defaultView,
  });
  try {
    return await domToCanvas(ctx);
  } finally {
    ctx.node = seed;
    ctx.requests.clear();
  }
}

function rasterizeRoot(
  root: HTMLElement,
  width: number,
  height: number,
  scale: number,
): Promise<HTMLCanvasElement> {
  pending++;
  clearTimeout(reaper);
  reaper = undefined;
  const run = queue
    .then(() => shoot(root, width, height, scale))
    .finally(() => {
      if (--pending === 0) reaper = setTimeout(reap, IDLE_MS);
    });
  queue = run.catch(() => undefined);
  return run;
}

function opaqueBox(
  data: Uint8ClampedArray,
  stride: number,
  x0: number,
  y0: number,
  w: number,
  h: number,
): { x: number; y: number; w: number; h: number } | null {
  if (w <= 0 || h <= 0) return null;
  const step = w * h > 32_768 ? 2 : 1;
  let minY = -1;
  outerTop: for (let y = 0; y < h; y += step) {
    const row = ((y0 + y) * stride + x0) * 4 + 3;
    for (let x = 0; x < w; x += step) {
      if (data[row + x * 4]! > 8) {
        minY = Math.max(0, y - step + 1);
        break outerTop;
      }
    }
  }
  if (minY < 0) return null;

  let maxY = minY;
  outerBot: for (let y = h - 1; y >= minY; y -= step) {
    const row = ((y0 + y) * stride + x0) * 4 + 3;
    for (let x = 0; x < w; x += step) {
      if (data[row + x * 4]! > 8) {
        maxY = Math.min(h - 1, y + step - 1);
        break outerBot;
      }
    }
  }

  let minX = w - 1;
  outerLeft: for (let x = 0; x < w; x += step) {
    for (let y = minY; y <= maxY; y += step) {
      if (data[((y0 + y) * stride + x0 + x) * 4 + 3]! > 8) {
        minX = Math.max(0, x - step + 1);
        break outerLeft;
      }
    }
  }

  let maxX = minX;
  outerRight: for (let x = w - 1; x >= minX; x -= step) {
    for (let y = minY; y <= maxY; y += step) {
      if (data[((y0 + y) * stride + x0 + x) * 4 + 3]! > 8) {
        maxX = Math.min(w - 1, x + step - 1);
        break outerRight;
      }
    }
  }

  return { x: x0 + minX, y: y0 + minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

export async function rasterize(
  set: FrozenSet,
): Promise<{ atlas: HTMLCanvasElement; scale: number; pieces: DustPiece[]; kept: Frozen[] }> {
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_ATLAS_SCALE);
  const scale = Math.min(dpr, (dustMaxTexture() - GAP) / Math.max(set.width, set.height, 1));
  const atlas = await rasterizeRoot(set.sheet, set.width, set.height, scale);
  const ctx = atlas.getContext('2d', { willReadFrequently: true });
  const data = ctx?.getImageData(0, 0, atlas.width, atlas.height).data;
  const pieces: DustPiece[] = [];
  const kept: Frozen[] = [];
  let y = 0;
  for (const f of set.pieces) {
    const slot = {
      x: 0,
      y: Math.round(y * scale),
      w: Math.min(atlas.width, Math.round(f.rect.w * scale)),
      h: Math.min(atlas.height - Math.round(y * scale), Math.round(f.rect.h * scale)),
    };
    y += Math.ceil(f.rect.h) + GAP;
    const box = data ? opaqueBox(data, atlas.width, slot.x, slot.y, slot.w, slot.h) : slot;
    if (!box) continue;
    pieces.push({
      atlas: box,
      rect: {
        x: f.rect.x + (box.x - slot.x) / scale,
        y: f.rect.y + (box.y - slot.y) / scale,
        w: box.w / scale,
        h: box.h / scale,
      },
    });
    kept.push(f);
  }
  return { atlas, scale, pieces, kept };
}
