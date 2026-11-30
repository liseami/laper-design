/**
 * [INPUT]: react · ./chart-context · ./dither-paint · ./lib · ./series-context
 * [OUTPUT]: Bar · BarProps
 * [POS]: packages/laper-design/src/charts/dither-kit/bar.tsx — bar series declaration & hit targets
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

import { type ReactNode, useEffect } from 'react';
import { useChartPart } from './chart-context';
import type { DitherVariant } from './dither-paint';
import { isDevRuntime } from './lib';
import { SeriesContext } from './series-context';

export interface BarProps {
  dataKey: string;
  variant?: DitherVariant;
  strokeVariant?: 'solid' | 'dashed';
  isClickable?: boolean;
  children?: ReactNode;
}

export function Bar({
  dataKey,
  variant = 'gradient',
  strokeVariant = 'solid',
  isClickable = false,
  children,
}: BarProps) {
  const ctx = useChartPart('Bar', 'bar');
  const { registerSeries, unregisterSeries } = ctx;

  if (isDevRuntime() && !ctx.config[dataKey]) {
    console.warn(
      `<Bar dataKey="${dataKey}" />: "${dataKey}" is not in the chart \`config\`. Add it so the series has a color and label.`,
    );
  }

  useEffect(() => {
    registerSeries({ dataKey, kind: 'bar', variant, strokeVariant });
    return () => unregisterSeries(dataKey);
  }, [dataKey, variant, strokeVariant, registerSeries, unregisterSeries]);

  const band = ctx.bands[dataKey];
  if (!ctx.ready || !band) return null;

  const seed = ctx.seedOf(dataKey);
  const dimmed = ctx.selectedDataKey !== null && ctx.selectedDataKey !== dataKey;
  const si = ctx.configKeys.indexOf(dataKey);
  const n = ctx.configKeys.length;
  const onClick = () =>
    ctx.selectDataKey(ctx.selectedDataKey === dataKey ? null : dataKey);

  return (
    <>
      {isClickable &&
        band.map((b, i) => {
          const slot = ctx.barSlot(i, si, n);
          const top = ctx.y(b[1]);
          const base = ctx.y(b[0]);
          return (
            <rect
              key={i}
              x={slot.x}
              y={Math.min(top, base)}
              width={slot.width}
              height={Math.abs(base - top)}
              fill="transparent"
              style={{ cursor: 'pointer' }}
              onClick={onClick}
            />
          );
        })}
      <SeriesContext.Provider value={{ dataKey, seed, dimmed }}>
        {children}
      </SeriesContext.Provider>
    </>
  );
}
