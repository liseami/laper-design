import { describe, expect, it } from 'bun:test';
import { CaretMotion, type CaretRect, type CaretViewport } from '../caret/physics';

const baseViewport: CaretViewport = {
  layout: '400|sans|14px|20px|ltr',
  scrollX: 0,
  scrollY: 0,
};

const rectAt = (x: number, y = 10): CaretRect => ({
  x,
  y,
  width: 2,
  height: 18,
});

describe('caret/CaretMotion physics', () => {
  it('snaps directly to the initial target without animation', () => {
    const motion = new CaretMotion();
    const corners = motion.update(0, rectAt(20), baseViewport, 0);
    expect(corners).not.toBeNull();
    expect(motion.active).toBe(false);
    expect(corners![0]).toEqual({ x: 20, y: 10 });
    expect(corners![1]).toEqual({ x: 22, y: 10 });
    expect(corners![2]).toEqual({ x: 22, y: 28 });
    expect(corners![3]).toEqual({ x: 20, y: 28 });
  });

  it('animates with trailing corners on intentional jumps and converges without overshoot', () => {
    const motion = new CaretMotion();
    motion.update(0, rectAt(20), baseViewport, 0);

    // Jump 120px to the right with a new logical position
    const target = rectAt(140);
    const first = motion.update(1, target, baseViewport, 16);
    expect(first).not.toBeNull();
    expect(motion.active).toBe(true);

    // Step forward in 16ms increments until settled; no corner may overshoot x=142
    let now = 16;
    let last = first!;
    for (let i = 0; i < 40 && motion.active; i++) {
      now += 16;
      const next = motion.update(1, target, baseViewport, now);
      expect(next).not.toBeNull();
      last = next!;
      for (const pt of last) {
        expect(pt.x).toBeLessThanOrEqual(142.01);
        expect(pt.x).toBeGreaterThanOrEqual(19.99);
      }
    }

    expect(motion.active).toBe(false);
    expect(last[0].x).toBeCloseTo(140, 2);
    expect(last[1].x).toBeCloseTo(142, 2);
  });

  it('snaps immediately on layout changes or non-intentional geometry shifts', () => {
    const motion = new CaretMotion();
    motion.update(0, rectAt(20), baseViewport, 0);

    // Same logical position (e.g. remote collaborator edit) -> instant snap
    const snapped = motion.update(0, rectAt(80), baseViewport, 16);
    expect(motion.active).toBe(false);
    expect(snapped![0].x).toBe(80);

    // Layout key changed -> instant snap even if logical changed
    const reflowed = motion.update(
      1,
      rectAt(200),
      { ...baseViewport, layout: '600|sans|14px|20px|ltr' },
      32,
    );
    expect(motion.active).toBe(false);
    expect(reflowed![0].x).toBe(200);
  });

  it('translates corners cleanly on field scroll without triggering jump trail', () => {
    const motion = new CaretMotion();
    motion.update(0, rectAt(100, 100), baseViewport, 0);

    const scrolled = motion.update(
      0,
      rectAt(100, 60),
      { ...baseViewport, scrollY: 40 },
      16,
    );
    expect(motion.active).toBe(false);
    expect(scrolled![0]).toEqual({ x: 100, y: 60 });
  });

  it('resets and returns null for invalid/non-finite rectangles', () => {
    const motion = new CaretMotion();
    motion.update(0, rectAt(20), baseViewport, 0);
    expect(
      motion.update(1, { x: 0, y: 0, width: 0, height: 18 }, baseViewport, 16),
    ).toBeNull();
    expect(motion.active).toBe(false);
  });
});
