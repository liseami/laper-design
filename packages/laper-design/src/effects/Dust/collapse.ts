/**
 * [INPUT]: ../../motion (DUST, EASE_CSS) · Web Animations API
 * [OUTPUT]: Collapse (FLIP row settlement) · DUST_KEY
 * [POS]: packages/laper-design/src/effects/Dust/collapse.ts — smooth post-dissolve list row collapse
 * [PROTOCOL]: Update this header on change.
 */

import { DUST, EASE_CSS } from '../../motion';

export const DUST_KEY = 'data-dust-key';

const SETTLE_MS = 120;

function rowsOf(root: HTMLElement): Map<string, HTMLElement> {
  const out = new Map<string, HTMLElement>();
  root.querySelectorAll<HTMLElement>(`[${DUST_KEY}]`).forEach((el) => {
    const key = el.getAttribute(DUST_KEY);
    if (key !== null) out.set(key, el);
  });
  return out;
}

export class Collapse {
  private from = new Map<string, number>();
  private anims = new Map<HTMLElement, Animation>();
  private start: number | null = null;
  private opened = 0;

  constructor(private readonly root: HTMLElement) {}

  begin(): void {
    this.from.clear();
    for (const [key, el] of rowsOf(this.root)) {
      this.from.set(key, el.getBoundingClientRect().top);
    }
    this.cancel();
    this.start = null;
    this.opened = performance.now();
    requestAnimationFrame(() => {
      this.settle();
      requestAnimationFrame(() => this.settle());
    });
  }

  settle(): void {
    if (!this.from.size || performance.now() - this.opened > SETTLE_MS) return;
    const timeline = typeof document !== 'undefined' ? document.timeline?.currentTime : null;
    this.start ??= typeof timeline === 'number' ? timeline : performance.now();
    this.cancel();
    const rows = rowsOf(this.root);
    const moves: Array<[HTMLElement, number]> = [];
    for (const [key, el] of rows) {
      const before = this.from.get(key);
      if (before === undefined) continue;
      const dy = before - el.getBoundingClientRect().top;
      if (Math.abs(dy) >= 0.5) moves.push([el, dy]);
    }
    for (const [el, dy] of moves) {
      const anim = el.animate([{ translate: `0 ${dy}px` }, { translate: '0 0' }], {
        duration: DUST.collapseSeconds * 1000,
        easing: EASE_CSS.collapse,
      });
      anim.startTime = this.start;
      anim.onfinish = anim.oncancel = () => {
        if (this.anims.get(el) === anim) this.anims.delete(el);
      };
      this.anims.set(el, anim);
    }
  }

  private cancel(): void {
    this.anims.forEach((a) => a.cancel());
    this.anims.clear();
  }
}
