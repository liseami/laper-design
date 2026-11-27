/**
 * [INPUT]: CARET from ../motion · CaretRect from ./physics
 * [OUTPUT]: TextMirror, measureCollapsed, snapToDevice, TextControl, ViewCaret
 * [POS]: packages/laper-design/src/caret/measure.ts — DOM measurement layer for input/textarea & contenteditable.
 * [PROTOCOL]: Update this header on change.
 */

import { CARET } from '../motion';
import type { CaretRect } from './physics';

export type TextControl = HTMLInputElement | HTMLTextAreaElement;

export type ViewCaret = { left: number; top: number; height: number };

const MIRROR_PROPS = [
  'direction',
  'boxSizing',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'fontStyle',
  'fontVariant',
  'fontWeight',
  'fontStretch',
  'fontSize',
  'fontFamily',
  'fontFeatureSettings',
  'fontVariationSettings',
  'fontKerning',
  'lineHeight',
  'letterSpacing',
  'wordSpacing',
  'textAlign',
  'textTransform',
  'textIndent',
  'tabSize',
  'textRendering',
] as const;

export const snapToDevice = (v: number): number => {
  const dpr = window.devicePixelRatio || 1;
  return Math.round(v * dpr) / dpr;
};

export class TextMirror {
  private readonly mirror = document.createElement('div');
  private readonly before = document.createTextNode('');
  private readonly marker = document.createElement('span');
  private lastLayoutKey = '';
  private lastW = -1;
  private lastH = -1;

  constructor(private readonly field: TextControl) {
    const multiline = field instanceof HTMLTextAreaElement;
    Object.assign(this.mirror.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      visibility: 'hidden',
      pointerEvents: 'none',
      overflow: 'hidden',
      whiteSpace: multiline ? 'pre-wrap' : 'pre',
      overflowWrap: multiline ? 'break-word' : 'normal',
    });
    this.mirror.setAttribute('aria-hidden', 'true');
    if (multiline) {
      this.mirror.append(this.before, this.marker);
    } else {
      const line = document.createElement('div');
      Object.assign(line.style, { flex: 'none', minWidth: '100%' });
      line.append(this.before, this.marker);
      Object.assign(this.mirror.style, { display: 'flex', alignItems: 'center' });
      this.mirror.append(line);
    }
    document.body.append(this.mirror);
  }

  measure(cs: CSSStyleDeclaration, offset: number, layoutKey?: string): CaretRect {
    const f = this.field;
    const m = this.mirror.style;
    const cw = f.clientWidth;
    const ch = f.clientHeight;
    if (!layoutKey || layoutKey !== this.lastLayoutKey) {
      for (const p of MIRROR_PROPS) {
        m[p] = cs[p];
      }
      m.boxSizing = 'border-box';
      this.lastLayoutKey = layoutKey ?? '';
      this.lastW = -1;
      this.lastH = -1;
    }
    if (cw !== this.lastW) {
      m.width = `${cw}px`;
      this.lastW = cw;
    }
    if (ch !== this.lastH) {
      m.height = `${ch}px`;
      this.lastH = ch;
    }
    this.before.data = f.value.slice(0, offset);
    this.marker.textContent = f.value.slice(offset) || '\u200b';
    const box = this.mirror.getBoundingClientRect();
    const at = this.marker.getClientRects()[0] ?? this.marker.getBoundingClientRect();
    const x = Math.min(at.left - box.left, f.scrollWidth - CARET.width);
    return {
      x: snapToDevice(Math.max(0, x) + f.clientLeft),
      y: snapToDevice(at.top - box.top + f.clientTop),
      width: CARET.width,
      height: snapToDevice(at.height),
    };
  }

  dispose() {
    this.mirror.remove();
  }
}

const usable = (r: DOMRect | undefined): r is DOMRect =>
  !!r && r.height > 0 && Number.isFinite(r.left) && Number.isFinite(r.top);

function inText(text: Text, offset: number): ViewCaret | null {
  const range = document.createRange();
  range.setStart(text, offset);
  range.collapse(true);
  const r = range.getClientRects()[0];
  if (usable(r)) return { left: r.left, top: r.top, height: r.height };

  if (offset < text.length) {
    range.setEnd(text, offset + 1);
    const next = range.getClientRects()[0];
    if (usable(next)) return { left: next.left, top: next.top, height: next.height };
  }
  if (offset > 0) {
    range.setStart(text, offset - 1);
    range.setEnd(text, offset);
    const rects = range.getClientRects();
    const prev = rects[rects.length - 1];
    if (usable(prev)) return { left: prev.right, top: prev.top, height: prev.height };
  }
  return null;
}

function inEmptyBlock(el: Element): ViewCaret | null {
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return null;
  const cs = getComputedStyle(el);
  const px = (v: string) => parseFloat(v) || 0;
  const fontSize = px(cs.fontSize) || 16;
  const lineHeight =
    cs.lineHeight === 'normal' ? fontSize * 1.2 : px(cs.lineHeight) || fontSize * 1.2;
  const rtl = cs.direction === 'rtl';
  const left = rtl
    ? r.right - px(cs.borderRightWidth) - px(cs.paddingRight) - CARET.width
    : r.left + px(cs.borderLeftWidth) + px(cs.paddingLeft) + px(cs.textIndent);
  return {
    left,
    top: r.top + px(cs.borderTopWidth) + px(cs.paddingTop),
    height: Math.min(lineHeight, r.height || lineHeight),
  };
}

export function measureCollapsed(node: Node, offset: number): ViewCaret | null {
  if (node.nodeType === Node.TEXT_NODE) {
    const hit = inText(node as Text, offset);
    if (hit) return hit;
    return node.parentElement ? inEmptyBlock(node.parentElement) : null;
  }
  if (!(node instanceof Element)) return null;
  const after = node.childNodes[offset];
  const before = node.childNodes[offset - 1];
  if (after?.nodeType === Node.TEXT_NODE && (after as Text).length > 0) {
    const hit = inText(after as Text, 0);
    if (hit) return hit;
  }
  if (before?.nodeType === Node.TEXT_NODE && (before as Text).length > 0) {
    const hit = inText(before as Text, (before as Text).length);
    if (hit) return hit;
  }
  if (after instanceof Element) {
    const r = after.getClientRects()[0];
    if (usable(r)) return { left: r.left, top: r.top, height: r.height };
  }
  if (before instanceof Element && before.tagName !== 'BR') {
    const rects = before.getClientRects();
    const r = rects[rects.length - 1];
    if (usable(r)) return { left: r.right, top: r.top, height: r.height };
  }
  return inEmptyBlock(node);
}
