/**
 * [INPUT]: CARET from ../motion · THEME_ACCENT_CHANGE_EVENT from ../tokens/themeAccent · isWebKit from ../utils/platform · ./physics · ./measure
 * [OUTPUT]: installCaret, CARET_ATTR, NATIVE_CARET
 * [POS]: packages/laper-design/src/caret/host.ts — single global caret host tracking document.activeElement.
 *        Opt out per field or subtree with `data-caret="native"`. Automatically yields to CoreAnimation on WebKit.
 * [PROTOCOL]: Update this header on change.
 */

import { CARET } from '../motion';
import { THEME_ACCENT_CHANGE_EVENT } from '../tokens/themeAccent';
import { isWebKit } from '../utils/platform';
import { CaretMotion, type CaretCorners, type CaretRect } from './physics';
import { TextMirror, measureCollapsed, snapToDevice, type TextControl } from './measure';

/** Opt-out attribute: set `data-caret="native"` on a field or ancestor to restore browser caret */
export const CARET_ATTR = 'data-caret';
export const NATIVE_CARET = 'native';
const NATIVE_SELECTOR = `[${CARET_ATTR}="${NATIVE_CARET}"]`;

const LINE_TYPES = new Set(['text', 'search', 'url', 'tel']);
const INTENT_WINDOW_MS = 500;
const NO_CARET_SELECTOR = '[contenteditable="false"], [data-slate-spacer]';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

type Probe = {
  identity: string;
  target: CaretRect;
  layout: string;
  scrollX: number;
  scrollY: number;
  stamp: string;
};

const isTextControl = (el: Element): el is TextControl =>
  el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;

const clips = (cs: CSSStyleDeclaration) =>
  cs.overflowX !== 'visible' || cs.overflowY !== 'visible';

const serials = new WeakMap<Node, number>();
let nextSerial = 1;
function serialOf(node: Node): number {
  let s = serials.get(node);
  if (!s) {
    s = nextSerial++;
    serials.set(node, s);
  }
  return s;
}

function caretColorOf(el: HTMLElement): string | null {
  const cs = getComputedStyle(el);
  const raw = cs.caretColor && cs.caretColor !== 'auto' ? cs.caretColor : cs.color;
  if (
    !raw ||
    raw === 'transparent' ||
    /\/\s*0(\.0+)?\s*\)$/.test(raw) ||
    /^rgba\(.*,\s*0(\.0+)?\s*\)$/.test(raw)
  ) {
    return null;
  }
  return raw;
}

function clippersOf(el: HTMLElement): HTMLElement[] {
  const list: HTMLElement[] = [];
  for (
    let p = el.parentElement;
    p && p !== document.body && p !== document.documentElement;
    p = p.parentElement
  ) {
    if (clips(getComputedStyle(p))) list.push(p);
  }
  return list;
}

class Session {
  private readonly motion = new CaretMotion();
  private readonly clip = document.createElement('div');
  private readonly bar = document.createElement('div');
  private readonly mirror: TextMirror | null;
  private readonly style: CSSStyleDeclaration;
  private readonly restore: string;
  private readonly clippers: HTMLElement[];
  private readonly selfClips: boolean;
  private readonly observers: Array<{ disconnect(): void }> = [];
  private frame = 0;
  private timer = 0;
  private intentAt = -Infinity;
  private logical = 0;
  private identity = '';
  private edits = 0;
  private textKey = '';
  private local: CaretRect | null = null;
  private movedAt = 0;
  private stamp = '';
  private clipKey = '';

  constructor(
    readonly field: HTMLElement,
    color: string,
  ) {
    this.style = getComputedStyle(field);
    this.restore = field.style.caretColor;
    field.style.caretColor = 'transparent';
    this.mirror = isTextControl(field) ? new TextMirror(field) : null;
    this.selfClips = !!this.mirror || clips(this.style);
    this.clippers = clippersOf(field);

    Object.assign(this.clip.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      width: '0',
      height: '0',
      overflow: 'hidden',
      pointerEvents: 'none',
      zIndex: '2147483647',
      contain: 'layout style',
    });
    Object.assign(this.bar.style, {
      position: 'absolute',
      inset: '0',
      background: color,
      visibility: 'hidden',
    });
    this.clip.setAttribute('aria-hidden', 'true');
    this.clip.append(this.bar);
    document.body.append(this.clip);

    const resize = new ResizeObserver(this.wake);
    resize.observe(field);
    this.observers.push(resize);
    if (!this.mirror) {
      const mutation = new MutationObserver(this.edited);
      mutation.observe(field, { childList: true, characterData: true, subtree: true });
      this.observers.push(mutation);
    }
    this.wake();
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    window.clearTimeout(this.timer);
    for (const o of this.observers) o.disconnect();
    this.clip.remove();
    this.mirror?.dispose();
    this.field.style.caretColor = this.restore;
  }

  wake = () => {
    if (this.frame) return;
    window.clearTimeout(this.timer);
    this.timer = 0;
    this.frame = requestAnimationFrame(this.tick);
  };

  intend = () => {
    this.intentAt = performance.now();
  };

  refreshColor = () => {
    this.field.style.caretColor = this.restore;
    const nextColor = caretColorOf(this.field);
    this.field.style.caretColor = 'transparent';
    if (nextColor) {
      this.bar.style.background = nextColor;
    }
  };

  private edited = () => {
    this.edits++;
    this.wake();
  };

  private tick = (now: number) => {
    this.frame = 0;
    const f = this.field;
    if (document.activeElement !== f || !f.isConnected) {
      claim(document.activeElement);
      return;
    }
    if (!document.hasFocus()) return this.hide();

    const box = f.getBoundingClientRect();
    const sx = f.offsetWidth ? box.width / f.offsetWidth : 0;
    const sy = f.offsetHeight ? box.height / f.offsetHeight : 0;
    if (!sx || !sy) return this.hide();
    const probe = this.mirror
      ? this.probeText(f as TextControl)
      : this.probeEditable(box, sx, sy);
    if (!probe) return this.hide();

    if (probe.identity !== this.identity) {
      if (this.identity && now - this.intentAt < INTENT_WINDOW_MS) this.logical++;
      this.identity = probe.identity;
    }
    const corners = this.motion.update(this.logical, probe.target, probe, now);
    if (!corners) return this.hide();
    if (probe.stamp !== this.stamp || this.motion.active) {
      this.stamp = probe.stamp;
      this.movedAt = now;
    }
    if (this.draw(corners, box, sx, sy, now)) this.schedule(now);
  };

  private probeText(f: TextControl): Probe | null {
    const start = f.selectionStart;
    const end = f.selectionEnd;
    if (start === null || end === null || start !== end) return null;
    const cs = this.style;
    const layout = [
      f.clientWidth,
      f instanceof HTMLInputElement ? f.clientHeight : '',
      cs.fontFamily,
      cs.fontSize,
      cs.fontWeight,
      cs.lineHeight,
      cs.letterSpacing,
      cs.textAlign,
      cs.paddingLeft,
      cs.paddingTop,
      cs.direction,
    ].join('|');
    const key = `${layout}\u0000${start}\u0000${f.value}`;
    if (key !== this.textKey || !this.local) {
      this.textKey = key;
      this.local = this.mirror!.measure(cs, start, layout);
    }
    return {
      identity: String(start),
      target: {
        ...this.local,
        x: this.local.x - f.scrollLeft,
        y: this.local.y - f.scrollTop,
      },
      layout,
      scrollX: f.scrollLeft,
      scrollY: f.scrollTop,
      stamp: key,
    };
  }

  private probeEditable(box: DOMRect, sx: number, sy: number): Probe | null {
    const f = this.field;
    const sel = document.getSelection();
    if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return null;
    const node = sel.focusNode;
    if (!node || !f.contains(node)) return null;
    const host = node instanceof Element ? node : node.parentElement;
    const blocked = host?.closest(NO_CARET_SELECTOR);
    if (blocked && blocked !== f && f.contains(blocked)) return null;
    const at = measureCollapsed(node, sel.focusOffset);
    if (!at) return null;
    const cs = this.style;
    const identity = `${serialOf(node)}:${sel.focusOffset}`;
    return {
      identity,
      target: {
        x: snapToDevice((at.left - box.left) / sx),
        y: snapToDevice((at.top - box.top) / sy),
        width: CARET.width,
        height: snapToDevice(at.height / sy),
      },
      layout: [f.clientWidth, cs.fontFamily, cs.fontSize, cs.lineHeight, cs.direction].join('|'),
      scrollX: f.scrollLeft,
      scrollY: f.scrollTop,
      stamp: `${identity}|${this.edits}`,
    };
  }

  private draw(
    corners: CaretCorners,
    box: DOMRect,
    sx: number,
    sy: number,
    now: number,
  ): boolean {
    const f = this.field;
    let l = 0;
    let t = 0;
    let r = window.innerWidth;
    let b = window.innerHeight;
    const cut = (x: { left: number; top: number; right: number; bottom: number }) => {
      l = Math.max(l, x.left);
      t = Math.max(t, x.top);
      r = Math.min(r, x.right);
      b = Math.min(b, x.bottom);
    };
    if (this.selfClips) {
      cut({
        left: box.left + f.clientLeft * sx,
        top: box.top + f.clientTop * sy,
        right: box.left + (f.clientLeft + f.clientWidth) * sx,
        bottom: box.top + (f.clientTop + f.clientHeight) * sy,
      });
    }
    for (const c of this.clippers) cut(c.getBoundingClientRect());

    if (r <= l || b <= t) {
      this.bar.style.visibility = 'hidden';
      return false;
    }
    const clipKey = `${l}|${t}|${r}|${b}`;
    if (clipKey !== this.clipKey) {
      this.clipKey = clipKey;
      Object.assign(this.clip.style, {
        left: `${l}px`,
        top: `${t}px`,
        width: `${r - l}px`,
        height: `${b - t}px`,
      });
    }
    this.bar.style.clipPath = `polygon(${corners
      .map((p) => `${box.left + p.x * sx - l}px ${box.top + p.y * sy - t}px`)
      .join(', ')})`;
    const phase = Math.floor((now - this.movedAt) / (CARET.blink * 1000));
    this.bar.style.visibility = this.motion.active || phase % 2 === 0 ? 'visible' : 'hidden';
    return true;
  }

  private schedule(now: number) {
    if (this.motion.active) {
      this.frame = requestAnimationFrame(this.tick);
      return;
    }
    const half = CARET.blink * 1000;
    const next = this.movedAt + (Math.floor((now - this.movedAt) / half) + 1) * half;
    this.timer = window.setTimeout(this.wake, Math.max(16, next - now));
  }

  private hide() {
    this.bar.style.visibility = 'hidden';
    this.motion.reset();
    this.identity = '';
    this.stamp = '';
    window.clearTimeout(this.timer);
    this.timer = 0;
  }
}

let session: Session | null = null;
let reduced: MediaQueryList | null = null;

function eligible(el: Element | null): el is HTMLElement {
  if (!(el instanceof HTMLElement) || el.closest(NATIVE_SELECTOR)) return false;
  if (el instanceof HTMLTextAreaElement) return !el.readOnly && !el.disabled;
  if (el instanceof HTMLInputElement)
    return LINE_TYPES.has(el.type) && !el.readOnly && !el.disabled;
  return el.isContentEditable;
}

function release() {
  session?.dispose();
  session = null;
}

function claim(el: Element | null) {
  if (session && session.field === el) return;
  release();
  if (!eligible(el) || reduced?.matches) return;
  const color = caretColorOf(el);
  if (color) session = new Session(el, color);
}

const wake = () => session?.wake();
const intendAndWake = () => {
  session?.intend();
  session?.wake();
};
const onFocusIn = (e: FocusEvent) => claim(e.target as Element);
const onFocusOut = () => queueMicrotask(() => claim(document.activeElement));
const onReducedChange = () => {
  release();
  claim(document.activeElement);
};
const onThemeAccentChange = () => {
  session?.refreshColor();
};

const INTENT_EVENTS = [
  'keydown',
  'pointerdown',
  'beforeinput',
  'input',
  'compositionstart',
  'compositionupdate',
  'paste',
  'cut',
  'drop',
] as const;

const WAKE_EVENTS = [
  'selectionchange',
  'select',
  'keyup',
  'pointerup',
  'compositionend',
  'visibilitychange',
] as const;

/** Installs the global smooth caret overlay; returns an unmount cleanup function. */
export function installCaret(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined' || isWebKit) {
    return () => {};
  }
  reduced = window.matchMedia(REDUCED_MOTION);
  const passive = { capture: true, passive: true } as const;
  document.addEventListener('focusin', onFocusIn, true);
  document.addEventListener('focusout', onFocusOut, true);
  for (const type of INTENT_EVENTS) document.addEventListener(type, intendAndWake, passive);
  for (const type of WAKE_EVENTS) document.addEventListener(type, wake, passive);
  document.addEventListener('scroll', wake, passive);
  window.addEventListener('resize', wake, { passive: true });
  window.addEventListener('focus', wake);
  window.addEventListener('blur', wake);
  window.addEventListener(THEME_ACCENT_CHANGE_EVENT, onThemeAccentChange);
  reduced.addEventListener('change', onReducedChange);
  claim(document.activeElement);

  return () => {
    document.removeEventListener('focusin', onFocusIn, true);
    document.removeEventListener('focusout', onFocusOut, true);
    for (const type of INTENT_EVENTS) document.removeEventListener(type, intendAndWake, passive);
    for (const type of WAKE_EVENTS) document.removeEventListener(type, wake, passive);
    document.removeEventListener('scroll', wake, passive);
    window.removeEventListener('resize', wake);
    window.removeEventListener('focus', wake);
    window.removeEventListener('blur', wake);
    window.removeEventListener(THEME_ACCENT_CHANGE_EVENT, onThemeAccentChange);
    reduced?.removeEventListener('change', onReducedChange);
    reduced = null;
    release();
  };
}
