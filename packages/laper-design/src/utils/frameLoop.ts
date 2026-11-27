/**
 * [INPUT]: ./appVisibility, requestAnimationFrame, IntersectionObserver, react
 * [OUTPUT]: createFrameTask(tick, options), useFrameTask(tick, elementRef), FrameTick, FrameTask, FrameTaskOptions
 * [POS]: packages/laper-design/src/utils/frameLoop.ts — unified single-rAF scheduler gated by viewport & visibility.
 * [PROTOCOL]: Update this header on change.
 */

import { useEffect, useRef, useState } from 'react';
import { isAppVisible, subscribeAppVisibility } from './appVisibility';

export type FrameTick = (now: number) => boolean;

export interface FrameTask {
  /** Wake task to run on next animation frame */
  wake: () => void;
  /** Unregister task and release viewport observation */
  dispose: () => void;
}

export interface FrameTaskOptions {
  /** Pause automatically when this element leaves the viewport */
  element?: Element | null;
  /** Fired when `(inView && isAppVisible)` flips */
  onGate?: (open: boolean) => void;
}

interface TaskState {
  tick: FrameTick;
  awake: boolean;
  inView: boolean;
  element: Element | null;
  onGate: ((open: boolean) => void) | null;
  gateOpen: boolean;
}

const tasks = new Set<TaskState>();
let rafId = 0;
let unsubscribeVisibility: (() => void) | null = null;

const runnable = (task: TaskState) => task.awake && task.inView;

const syncGate = (task: TaskState) => {
  if (!task.onGate) return;
  const open = task.inView && isAppVisible();
  if (open === task.gateOpen) return;
  task.gateOpen = open;
  task.onGate(open);
};

const schedule = () => {
  if (rafId || !isAppVisible() || typeof requestAnimationFrame === 'undefined') return;
  for (const task of tasks) {
    if (runnable(task)) {
      rafId = requestAnimationFrame(frame);
      return;
    }
  }
};

function frame(now: number) {
  rafId = 0;
  for (const task of tasks) {
    if (!runnable(task)) continue;
    try {
      task.awake = task.tick(now) === true;
    } catch {
      task.awake = false;
    }
  }
  schedule();
}

const onVisibility = (visible: boolean) => {
  tasks.forEach(syncGate);
  if (visible) {
    schedule();
  } else if (rafId && typeof cancelAnimationFrame !== 'undefined') {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
};

const byElement = new Map<Element, Set<TaskState>>();
let observer: IntersectionObserver | null = null;

const getObserver = (): IntersectionObserver | null => {
  if (observer || typeof IntersectionObserver === 'undefined') return observer;
  observer = new IntersectionObserver((entries) => {
    let opened = false;
    for (const entry of entries) {
      byElement.get(entry.target)?.forEach((task) => {
        task.inView = entry.isIntersecting;
        syncGate(task);
        opened ||= entry.isIntersecting;
      });
    }
    if (opened) schedule();
  });
  return observer;
};

const watch = (task: TaskState) => {
  const io = task.element && getObserver();
  if (!io || !task.element) return;
  task.inView = false;
  const group = byElement.get(task.element) ?? new Set<TaskState>();
  if (group.size === 0) io.observe(task.element);
  group.add(task);
  byElement.set(task.element, group);
};

const unwatch = (task: TaskState) => {
  if (!task.element) return;
  const group = byElement.get(task.element);
  if (!group) return;
  group.delete(task);
  if (group.size === 0) {
    byElement.delete(task.element);
    observer?.unobserve(task.element);
  }
};

export function createFrameTask(tick: FrameTick, options: FrameTaskOptions = {}): FrameTask {
  const task: TaskState = {
    tick,
    awake: true,
    inView: true,
    element: options.element ?? null,
    onGate: options.onGate ?? null,
    gateOpen: true,
  };
  unsubscribeVisibility ??= subscribeAppVisibility(onVisibility);
  tasks.add(task);
  watch(task);
  if (!task.element) syncGate(task);
  schedule();

  return {
    wake: () => {
      if (!tasks.has(task)) return;
      task.awake = true;
      schedule();
    },
    dispose: () => {
      tasks.delete(task);
      unwatch(task);
    },
  };
}

export function useFrameTask(
  tick: FrameTick,
  elementRef?: { current: Element | null },
): { wake: () => void } {
  const tickRef = useRef(tick);
  tickRef.current = tick;
  const taskRef = useRef<FrameTask | null>(null);
  const [handle] = useState(() => ({ wake: () => taskRef.current?.wake() }));

  useEffect(() => {
    const task = createFrameTask((now) => tickRef.current(now), {
      element: elementRef?.current ?? null,
    });
    taskRef.current = task;
    return () => {
      task.dispose();
      taskRef.current = null;
    };
  }, [elementRef]);

  return handle;
}
