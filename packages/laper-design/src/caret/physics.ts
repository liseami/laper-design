/**
 * [INPUT]: CARET constants from ../motion
 * [OUTPUT]: CaretMotion class and CaretRect / CaretViewport / CaretCorners types
 * [POS]: packages/laper-design/src/caret/physics.ts — pure DOM-free 4-corner critically-damped caret physics kernel.
 *
 * Adapted from Zed's `crates/editor/src/cursor_animation.rs`, originally derived from
 * vscode-neovide-cursor (Copyright (c) 2025 LengineerC, MIT License).
 * [SOURCE]: https://github.com/LengineerC/vscode-neovide-cursor (MIT). Zed's editor crate is
 *           GPL-3.0-or-later: never copy Zed-only code into this file.
 *
 * [PROTOCOL]: Update this header on change.
 */

import { CARET } from '../motion';

export type CaretRect = { x: number; y: number; width: number; height: number };

export type CaretViewport = { layout: string; scrollX: number; scrollY: number };

/** Clockwise corners: top-left, top-right, bottom-right, bottom-left */
export type CaretCorners = readonly [Point, Point, Point, Point];

type Point = { x: number; y: number };

/**
 * Critically damped spring per axis: x(t) = (x0 + (v0 + ω·x0)·t)·e^(-ω·t), ω = 4 / length (ζ = 1, zero overshoot).
 */
class Spring {
  position = 0;
  velocity = 0;

  update(dt: number, length: number): boolean {
    if (
      !Number.isFinite(dt) ||
      dt < 0 ||
      !Number.isFinite(length) ||
      length <= dt ||
      Math.abs(this.position) < CARET.epsilonReset
    ) {
      this.reset();
      return false;
    }
    if (dt === 0) return Math.abs(this.position) >= CARET.epsilonActive;
    const omega = 4 / length;
    const x0 = this.position;
    const combined = x0 * omega + this.velocity;
    const decay = Math.exp(-omega * dt);
    this.position = (x0 + combined * dt) * decay;
    this.velocity = decay * (-x0 * omega - combined * dt * omega + combined);
    if (
      !Number.isFinite(this.position) ||
      !Number.isFinite(this.velocity) ||
      Math.abs(this.position) < CARET.epsilonReset
    ) {
      this.reset();
      return false;
    }
    return Math.abs(this.position) >= CARET.epsilonActive;
  }

  reset() {
    this.position = 0;
    this.velocity = 0;
  }
}

const unit = (p: Point): Point => {
  const len = Math.hypot(p.x, p.y);
  return len === 0 || !Number.isFinite(len) ? { x: 0, y: 0 } : { x: p.x / len, y: p.y / len };
};

const near = (a: number, b: number) => Math.abs(a - b) <= CARET.epsilonGeometry;

const finite = (r: CaretRect) =>
  [r.x, r.y, r.width, r.height].every(Number.isFinite) && r.width > 0 && r.height > 0;

class Corner {
  current: Point = { x: 0, y: 0 };
  target: Point = { x: 0, y: 0 };
  readonly h = new Spring();
  readonly v = new Spring();
  length = 0;

  constructor(readonly relative: Point) {}

  destination(r: CaretRect): Point {
    return {
      x: r.x + r.width / 2 + this.relative.x * r.width,
      y: r.y + r.height / 2 + this.relative.y * r.height,
    };
  }

  alignment(r: CaretRect): number {
    const d = this.destination(r);
    const travel = unit({ x: d.x - this.current.x, y: d.y - this.current.y });
    const dir = unit(this.relative);
    return travel.x * dir.x + travel.y * dir.y;
  }

  snap(r: CaretRect) {
    const d = this.destination(r);
    this.current = d;
    this.target = d;
    this.h.reset();
    this.v.reset();
  }

  retarget(r: CaretRect, rank: number) {
    const d = this.destination(r);
    const jumpX = (d.x - this.target.x) / Math.max(r.width, Number.EPSILON);
    const jumpY = (d.y - this.target.y) / Math.max(r.height, Number.EPSILON);
    const jump = unit({ x: jumpX, y: jumpY });
    const dir = unit(this.relative);
    const leading = jump.x * dir.x + jump.y * dir.y;
    const short =
      Math.abs(jumpX) <= CARET.shortMoveCells && Math.abs(jumpY) <= CARET.epsilonReset;
    const base = short ? Math.min(CARET.length, CARET.shortLength) : CARET.length;
    const rankFactor = CARET.rankFactors[Math.min(rank, 3)] ?? 0.3;
    const reference = leading > CARET.leadingAlignment ? CARET.snapLength : base * rankFactor;
    this.length = base + (reference - base) * CARET.trailSize;
    if (this.length > CARET.resetThreshold) {
      this.h.reset();
      this.v.reset();
    }
    this.target = d;
    this.h.position = d.x - this.current.x;
    this.v.position = d.y - this.current.y;
  }

  update(dt: number, maxTrail: number): boolean {
    this.h.update(dt, this.length);
    this.v.update(dt, this.length);
    this.h.position = Math.min(maxTrail, Math.max(-maxTrail, this.h.position));
    this.v.position = Math.min(maxTrail, Math.max(-maxTrail, this.v.position));
    this.current = { x: this.target.x - this.h.position, y: this.target.y - this.v.position };
    return (
      Math.abs(this.h.position) > CARET.epsilonCorner ||
      Math.abs(this.v.position) > CARET.epsilonCorner
    );
  }

  translate(dx: number, dy: number) {
    this.current = { x: this.current.x + dx, y: this.current.y + dy };
    this.target = { x: this.target.x + dx, y: this.target.y + dy };
  }
}

const RELATIVE: readonly Point[] = [
  { x: -0.5, y: -0.5 },
  { x: 0.5, y: -0.5 },
  { x: 0.5, y: 0.5 },
  { x: -0.5, y: 0.5 },
];

export class CaretMotion {
  private readonly corners = RELATIVE.map((r) => new Corner(r));
  private geometry: CaretRect | null = null;
  private logical: number | null = null;
  private viewport: CaretViewport | null = null;
  private lastFrame: number | null = null;
  active = false;

  update(
    logical: number,
    rect: CaretRect,
    viewport: CaretViewport,
    now: number,
  ): CaretCorners | null {
    if (
      !finite(rect) ||
      !Number.isFinite(viewport.scrollX) ||
      !Number.isFinite(viewport.scrollY)
    ) {
      this.reset();
      return null;
    }
    let previous = this.geometry;
    const lastViewport = this.viewport;
    if (!previous || !lastViewport) return this.snap(logical, rect, viewport, now);

    const moved = this.logical !== logical;
    if (lastViewport.layout !== viewport.layout) return this.snap(logical, rect, viewport, now);
    if (lastViewport.scrollX !== viewport.scrollX || lastViewport.scrollY !== viewport.scrollY) {
      this.translate(
        lastViewport.scrollX - viewport.scrollX,
        lastViewport.scrollY - viewport.scrollY,
      );
      previous = this.geometry;
    }

    if (!previous) return this.snap(logical, rect, viewport, now);

    const changed =
      !near(previous.x, rect.x) ||
      !near(previous.y, rect.y) ||
      !near(previous.width, rect.width) ||
      !near(previous.height, rect.height);
    if (!moved && changed) return this.snap(logical, rect, viewport, now);

    this.logical = logical;
    this.viewport = viewport;
    this.geometry = rect;

    if (moved && changed) {
      const dt = this.active ? this.elapsed(now) : 0;
      this.retarget(rect);
      this.advance(dt);
      this.lastFrame = now;
    } else if (this.active) {
      this.advance(this.elapsed(now));
      this.lastFrame = now;
    }
    return this.points();
  }

  reset() {
    this.geometry = null;
    this.logical = null;
    this.viewport = null;
    this.lastFrame = null;
    this.active = false;
    for (const c of this.corners) {
      c.h.reset();
      c.v.reset();
    }
  }

  private points(): CaretCorners {
    const [a, b, c, d] = this.corners;
    return [a!.current, b!.current, c!.current, d!.current];
  }

  private snap(
    logical: number,
    rect: CaretRect,
    viewport: CaretViewport,
    now: number,
  ): CaretCorners {
    for (const c of this.corners) c.snap(rect);
    this.geometry = rect;
    this.logical = logical;
    this.viewport = viewport;
    this.lastFrame = now;
    this.active = false;
    return this.points();
  }

  private translate(dx: number, dy: number) {
    for (const c of this.corners) c.translate(dx, dy);
    if (this.geometry) {
      this.geometry = { ...this.geometry, x: this.geometry.x + dx, y: this.geometry.y + dy };
    }
  }

  private retarget(rect: CaretRect) {
    const ranked = this.corners
      .map((c, i) => [i, c.alignment(rect)] as const)
      .sort((l, r) => l[1] - r[1]);
    const ranks: number[] = [];
    ranked.forEach(([i], rank) => {
      ranks[i] = rank;
    });
    this.corners.forEach((c, i) => c.retarget(rect, ranks[i] ?? 0));
    this.active = this.corners.some((c) => c.h.position !== 0 || c.v.position !== 0);
  }

  private elapsed(now: number): number {
    if (this.lastFrame === null) return 0;
    return Math.min(Math.max(0, (now - this.lastFrame) / 1000), CARET.maxFrame);
  }

  private advance(dt: number) {
    const g = this.geometry;
    const maxTrail = g ? Math.max(g.width, g.height) * CARET.maxTrail : 0;
    let active = false;
    for (const c of this.corners) active = c.update(dt, maxTrail) || active;
    this.active = active;
    if (!active && g) {
      for (const c of this.corners) c.snap(g);
    }
  }
}
