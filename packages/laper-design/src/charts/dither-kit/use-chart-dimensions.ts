/**
 * [INPUT]: react (useLayoutEffect, useRef, useState) · ResizeObserver (SSR-safe)
 * [OUTPUT]: useChartDimensions -> { ref, size }
 * [POS]: packages/laper-design/src/charts/dither-kit/use-chart-dimensions.ts
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

import { type RefObject, useLayoutEffect, useRef, useState } from 'react';

export interface ChartDimensions {
  width: number;
  height: number;
}

export function useChartDimensions(): {
  ref: RefObject<HTMLDivElement | null>;
  size: ChartDimensions;
} {
  const ref = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<ChartDimensions>({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const measure = () => {
      const width = Math.max(0, el.clientWidth);
      const height = Math.max(0, el.clientHeight);
      setSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height },
      );
    };

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      measure();
      return () => ro.disconnect();
    }

    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  return { ref, size };
}
