/**
 * [INPUT]: react · ../../motion (DUST) · ./capture · ./collapse · ./gl
 * [OUTPUT]: DUST_KEY · DUST_ID · DustDirection · DustAwayOptions · dissolve · useDustList · dustAway · dustAwayId · dustAwayIds · prepareDust · re-exports from gl/collapse
 * [POS]: packages/laper-design/src/effects/Dust/index.ts — WebGL2 particle dissolution effect entry
 * [PROTOCOL]: Update this header on change.
 */

import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react';
import { DUST } from '../../motion';
import { freeze, rasterize, warmCapture, type Frozen } from './capture';
import { Collapse, DUST_KEY } from './collapse';
import {
  DUST_MAX_ITEMS,
  DustStage,
  dustBatch,
  dustMaxTexture,
  dustSupported,
  type DustBatch,
  type DustPiece,
} from './gl';

export {
  Collapse,
  DUST_KEY,
  DUST_MAX_ITEMS,
  DustStage,
  dustBatch,
  dustMaxTexture,
  dustSupported,
  type DustBatch,
  type DustPiece,
};

export type DustDirection = 'up' | 'down';

export interface DustAwayOptions {
  sink?: { x: number; y: number; radius: number };
  onSettled?: () => void;
}

const SCREEN_LAYER_Z = '9999';

interface Layer {
  el: HTMLElement;
  inflight: number;
  staged: boolean;
  settlers: Array<() => void>;
}

const layers = new WeakMap<HTMLElement, Layer>();
const handoff = new WeakMap<DustBatch, Frozen[]>();

function layerOf(scroller: HTMLElement): Layer {
  let layer = layers.get(scroller);
  if (!layer || !layer.el.isConnected) {
    const el = document.createElement('div');
    el.setAttribute('aria-hidden', 'true');
    el.dataset.dustLayer = '';
    layer = { el, inflight: 0, staged: false, settlers: [] };
    layers.set(scroller, layer);
  }
  Object.assign(layer.el.style, {
    position: 'absolute',
    left: `${scroller.offsetLeft}px`,
    top: `${scroller.offsetTop}px`,
    width: `${scroller.offsetWidth}px`,
    height: `${scroller.offsetHeight}px`,
    overflow: 'hidden',
    pointerEvents: 'none',
  });
  if (layer.el.previousElementSibling !== scroller) scroller.after(layer.el);
  return layer;
}

function idle(scroller: HTMLElement, layer: Layer): void {
  if (layer.inflight || layer.staged) return;
  layer.el.remove();
  if (layers.get(scroller) === layer) layers.delete(scroller);
}

function fade(pieces: Frozen[], direction: DustDirection, reduced: boolean): Promise<void> {
  const shift = reduced ? 0 : direction === 'up' ? -12 : 12;
  return Promise.all(
    pieces.map((p) =>
      p.shown
        .animate(
          [
            { opacity: 1, translate: '0 0' },
            { opacity: 0, translate: `0 ${shift}px` },
          ],
          { duration: (DUST.fade * 1000) | 0, easing: 'ease-out', fill: 'forwards' },
        )
        .finished.catch(() => undefined)
        .then(() => p.shown.remove()),
    ),
  ).then(() => undefined);
}

const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function burstDust(
  elements: HTMLElement[],
  scroller: HTMLElement,
  direction: DustDirection,
): boolean {
  const host = scroller.parentElement;
  if (!host) return false;
  const view = scroller.getBoundingClientRect();
  const targets = elements.filter((el) => {
    const r = el.getBoundingClientRect();
    return (
      el.isConnected &&
      r.width >= 1 &&
      r.height >= 1 &&
      r.height <= DUST.maxHeight &&
      r.bottom > view.top &&
      r.top < view.bottom
    );
  });
  if (!targets.length) return false;
  const layer = layerOf(scroller);
  play(targets, layer, host, direction, () => idle(scroller, layer));
  return true;
}

function play(
  targets: HTMLElement[],
  layer: Layer,
  host: HTMLElement,
  direction: DustDirection,
  done: () => void,
  sink: DustAwayOptions['sink'] = undefined,
): void {
  const t0 = performance.now();
  const set = freeze(targets, layer.el, host);
  try {
    performance.measure('laper-dust:freeze', { start: t0 });
  } catch {
    // Ignore performance.measure errors
  }
  layer.inflight++;
  const settle = () => {
    layer.inflight--;
    done();
  };
  const reduced = reducedMotion();
  if (reduced) {
    set.sheet.remove();
    void fade(set.pieces, direction, true).then(settle);
    return;
  }
  requestAnimationFrame(() => {
    if (!dustSupported()) {
      set.sheet.remove();
      void fade(set.pieces, direction, false).then(settle);
      return;
    }
    rasterize(set)
      .then(({ atlas, scale, pieces, kept }) => {
        try {
          performance.measure('laper-dust:raster', {
            start: t0,
            detail: { pieces: pieces.length, atlas: [atlas.width, atlas.height] },
          });
        } catch {
          // Ignore performance.measure errors
        }
        set.sheet.remove();
        set.pieces.filter((p) => !kept.includes(p)).forEach((p) => p.shown.remove());
        const stage = pieces.length ? DustStage.claim(layer.el) : null;
        if (!stage) return fade(kept, direction, false);
        const sign = direction === 'up' ? 1 : -1;
        for (let i = 0; i < pieces.length; i += DUST_MAX_ITEMS) {
          const batch = dustBatch(
            atlas,
            scale,
            pieces.slice(i, i + DUST_MAX_ITEMS),
            sign,
            sink ?? null,
          );
          handoff.set(batch, kept.slice(i, i + DUST_MAX_ITEMS));
          stage.enqueue(batch);
        }
        layer.staged = true;
        stage.onFrame = (drawn) => {
          for (const b of drawn) {
            handoff.get(b)?.forEach((p) => p.shown.remove());
            handoff.delete(b);
          }
        };
        stage.onFinished = (undrawn) => {
          layer.staged = false;
          const orphans = undrawn.flatMap((b) => handoff.get(b) ?? []);
          undrawn.forEach((b) => handoff.delete(b));
          if (!orphans.length || !layer.el.isConnected) {
            orphans.forEach((p) => p.shown.remove());
            done();
            return;
          }
          layer.inflight++;
          void fade(orphans, direction, false).then(settle);
        };
        return undefined;
      })
      .catch(() => {
        set.sheet.remove();
        return fade(set.pieces, direction, false);
      })
      .finally(settle);
  });
}

let screen: Layer | null = null;

function screenLayer(): Layer {
  if (screen?.el.isConnected) return screen;
  const el = document.createElement('div');
  el.setAttribute('aria-hidden', 'true');
  el.dataset.dustLayer = '';
  Object.assign(el.style, {
    position: 'fixed',
    inset: '0',
    overflow: 'hidden',
    pointerEvents: 'none',
    zIndex: SCREEN_LAYER_Z,
  });
  document.body.append(el);
  screen = { el, inflight: 0, staged: false, settlers: [] };
  return screen;
}

interface ClipBox {
  top: number;
  left: number;
  bottom: number;
  right: number;
}

function onScreen(el: HTMLElement, clipCache?: Map<HTMLElement, ClipBox | null>): boolean {
  if (!el.isConnected) return false;
  if (
    typeof el.checkVisibility === 'function' &&
    !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  ) {
    return false;
  }
  const r = el.getBoundingClientRect();
  if (r.width < 1 || r.height < 1 || r.height > DUST.maxHeight) return false;
  let top = 0;
  let left = 0;
  let bottom = window.innerHeight;
  let right = window.innerWidth;
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    let c = clipCache?.get(p);
    if (c === undefined) {
      const s = getComputedStyle(p);
      if (s.overflowX === 'visible' && s.overflowY === 'visible') {
        c = null;
      } else {
        const pr = p.getBoundingClientRect();
        c = { top: pr.top, left: pr.left, bottom: pr.bottom, right: pr.right };
      }
      clipCache?.set(p, c);
    }
    if (!c) continue;
    top = Math.max(top, c.top);
    left = Math.max(left, c.left);
    bottom = Math.min(bottom, c.bottom);
    right = Math.min(right, c.right);
  }
  return r.bottom > top && r.top < bottom && r.right > left && r.left < right;
}

export const DUST_ID = 'data-dust-id';

export function dustAwayId(
  id: string | null | undefined,
  direction: DustDirection = 'up',
): boolean {
  if (!id || typeof document === 'undefined') return false;
  const escaped = typeof CSS !== 'undefined' && typeof CSS.escape === 'function' ? CSS.escape(id) : id;
  const el = document.querySelector<HTMLElement>(`[${DUST_ID}="${escaped}"]`);
  return dustAway(el, direction);
}

export function dustAwayIds(
  ids: readonly string[],
  direction: DustDirection = 'up',
): number {
  if (!ids.length || typeof document === 'undefined' || reducedMotion()) return 0;
  const clipCache = new Map<HTMLElement, ClipBox | null>();
  const escapeFn = typeof CSS !== 'undefined' && typeof CSS.escape === 'function' ? CSS.escape : (s: string) => s;
  const targets = ids
    .map((id) => document.querySelector<HTMLElement>(`[${DUST_ID}="${escapeFn(id)}"]`))
    .filter((el): el is HTMLElement => !!el && onScreen(el, clipCache));
  if (!targets.length) return 0;
  const layer = screenLayer();
  play(targets, layer, document.body, direction, () => settleScreen(layer));
  return targets.length;
}

function settleScreen(layer: Layer): void {
  if (layer.inflight || layer.staged) return;
  layer.settlers.splice(0).forEach((settle) => settle());
  layer.el.remove();
  if (screen === layer) screen = null;
}

export function dustAway(
  el: HTMLElement | null | undefined,
  direction: DustDirection = 'up',
  options: DustAwayOptions = {},
): boolean {
  if (!el || typeof document === 'undefined' || reducedMotion() || !onScreen(el)) return false;
  const layer = screenLayer();
  if (options.onSettled) layer.settlers.push(options.onSettled);
  play([el], layer, document.body, direction, () => settleScreen(layer), options.sink);
  return true;
}

interface Scope {
  scroller: HTMLElement;
  collapse: Collapse;
  owner: object;
}

const scopes = new Map<string, Scope>();

export function dissolve(
  scope: string,
  keys: string[],
  direction: DustDirection = 'up',
): boolean {
  const s = scopes.get(scope);
  if (!s || !s.scroller.isConnected || !keys.length) return false;
  const wanted = new Set(keys);
  const rows = [...s.scroller.querySelectorAll<HTMLElement>(`[${DUST_KEY}]`)].filter((el) => {
    const key = el.getAttribute(DUST_KEY);
    return key !== null && wanted.has(key);
  });
  s.collapse.begin();
  return burstDust(rows, s.scroller, direction);
}

export function useDustList(scope: string, scroller: RefObject<HTMLElement | null>): void {
  const owner = useRef({}).current;
  useLayoutEffect(() => {
    const el = scroller.current;
    const cur = scopes.get(scope);
    if (!el) {
      if (cur?.owner === owner) scopes.delete(scope);
      return;
    }
    if (!cur || cur.scroller !== el || cur.owner !== owner) {
      scopes.set(scope, { scroller: el, collapse: new Collapse(el), owner });
    }
    scopes.get(scope)!.collapse.settle();
  });
  useLayoutEffect(
    () => () => {
      if (scopes.get(scope)?.owner === owner) scopes.delete(scope);
    },
    [scope, owner],
  );
  useEffect(() => {
    const host = scroller.current?.parentElement;
    if (host) prepareDust(host);
  }, [scroller]);
}

let prepared = false;

export function prepareDust(host: HTMLElement): void {
  if (prepared || typeof window === 'undefined') return;
  prepared = true;
  const run = () => {
    if (!reducedMotion()) warmCapture(host);
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 2_000 });
  else setTimeout(run, 500);
}
