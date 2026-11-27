import { describe, expect, it } from 'bun:test';
import { isValidElement } from 'react';
import { cn, createFrameTask, emphasize } from '../utils';

describe('utils/cn', () => {
  it('merges conditional classes and resolves Tailwind conflicts', () => {
    const isHidden = false;
    expect(cn('px-2 py-1', isHidden && 'hidden', 'px-4')).toBe('py-1 px-4');
    expect(cn('text-sm', undefined, null, 'text-base')).toBe('text-base');
  });
});

describe('utils/emphasize', () => {
  it('returns plain strings unchanged when no asterisks exist', () => {
    expect(emphasize('Hello world')).toBe('Hello world');
    expect(emphasize('No closing *asterisk')).toBe('No closing *asterisk');
  });

  it('converts *keyword* spans into bold italic <em> React elements', () => {
    const result = emphasize('Delete *Scene 12* permanently?');
    expect(Array.isArray(result)).toBe(true);
    const nodes = result as unknown[];
    expect(nodes[0]).toBe('Delete ');
    expect(isValidElement(nodes[1])).toBe(true);
    const el = nodes[1] as { type: string; props: { className: string; children: string } };
    expect(el.type).toBe('em');
    expect(el.props.className).toContain('font-bold');
    expect(el.props.children).toBe('Scene 12');
    expect(nodes[2]).toBe(' permanently?');
  });
});

describe('utils/frameLoop', () => {
  it('runs a task on rAF, puts it to sleep when tick returns false, and wakes on demand', () => {
    const queue: Array<(now: number) => void> = [];
    const origRaf = globalThis.requestAnimationFrame;
    const origCancel = globalThis.cancelAnimationFrame;

    globalThis.requestAnimationFrame = (cb) => {
      queue.push(cb);
      return queue.length;
    };
    globalThis.cancelAnimationFrame = () => {};

    try {
      let calls = 0;
      let keepRunning = true;
      const task = createFrameTask(() => {
        calls++;
        return keepRunning;
      });

      expect(queue.length).toBe(1);
      // Frame 1: stays awake
      queue.shift()!(16);
      expect(calls).toBe(1);
      expect(queue.length).toBe(1);

      // Frame 2: returns false -> sleeps
      keepRunning = false;
      queue.shift()!(32);
      expect(calls).toBe(2);
      expect(queue.length).toBe(0);

      // Wake re-schedules
      task.wake();
      expect(queue.length).toBe(1);
      queue.shift()!(48);
      expect(calls).toBe(3);

      task.dispose();
    } finally {
      globalThis.requestAnimationFrame = origRaf;
      globalThis.cancelAnimationFrame = origCancel;
    }
  });

  it('isolates throwing tasks so sibling tasks continue ticking', () => {
    const queue: Array<(now: number) => void> = [];
    const origRaf = globalThis.requestAnimationFrame;
    const origCancel = globalThis.cancelAnimationFrame;

    globalThis.requestAnimationFrame = (cb) => {
      queue.push(cb);
      return queue.length;
    };
    globalThis.cancelAnimationFrame = () => {};

    try {
      let healthyTicks = 0;
      const bad = createFrameTask(() => {
        throw new Error('boom');
      });
      const good = createFrameTask(() => {
        healthyTicks++;
        return healthyTicks < 2;
      });

      queue.shift()!(16);
      expect(healthyTicks).toBe(1);
      expect(queue.length).toBe(1);

      queue.shift()!(32);
      expect(healthyTicks).toBe(2);
      expect(queue.length).toBe(0);

      bad.dispose();
      good.dispose();
    } finally {
      globalThis.requestAnimationFrame = origRaf;
      globalThis.cancelAnimationFrame = origCancel;
    }
  });
});
