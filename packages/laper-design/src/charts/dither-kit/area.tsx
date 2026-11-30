/**
 * [INPUT]: react · ./chart-context · ./dither-paint · ./lib · ./series-context
 * [OUTPUT]: Area · Line · AreaProps · LineProps
 * [POS]: packages/laper-design/src/charts/dither-kit/area.tsx — continuous series declarations
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

import { type ReactNode, useEffect } from 'react';
import { useChartPart } from './chart-context';
import type { DitherVariant } from './dither-paint';
import { isDevRuntime } from './lib';
import { SeriesContext } from './series-context';

export interface AreaProps {
  dataKey: string;
  variant?: DitherVariant;
  strokeVariant?: 'solid' | 'dashed';
  isClickable?: boolean;
  children?: ReactNode;
}

export type LineProps = AreaProps;

interface CartesianSeriesProps extends AreaProps {
  part: 'Area' | 'Line';
  kind: 'area' | 'line';
}

function CartesianSeries({
  part,
  kind,
  dataKey,
  variant = 'gradient',
  strokeVariant = 'solid',
  isClickable = false,
  children,
}: CartesianSeriesProps) {
  const ctx = useChartPart(part, kind === 'line' ? 'line' : 'area');
  const { registerSeries, unregisterSeries } = ctx;

  if (isDevRuntime() && !ctx.config[dataKey]) {
    console.warn(
      `<${part} dataKey="${dataKey}" />: "${dataKey}" is not in the chart \`config\`. Add it so the series has a color and label.`,
    );
  }

  useEffect(() => {
    registerSeries({ dataKey, kind, variant, strokeVariant });
    return () => unregisterSeries(dataKey);
  }, [dataKey, kind, variant, strokeVariant, registerSeries, unregisterSeries]);

  const band = ctx.bands[dataKey];
  if (!ctx.ready || !band) return null;

  const seed = ctx.seedOf(dataKey);
  const emphasis = ctx.selectedDataKey ?? ctx.focusDataKey;
  const dimmed = emphasis !== null && emphasis !== dataKey;
  const onClick = isClickable
    ? () => ctx.selectDataKey(ctx.selectedDataKey === dataKey ? null : dataKey)
    : undefined;

  let hitPath: string | null = null;
  if (isClickable) {
    const parts: string[] = [];
    band.forEach((b, i) => {
      parts.push(`${i === 0 ? 'M' : 'L'}${ctx.xCenter(i)},${ctx.y(b[1])}`);
    });
    for (let i = band.length - 1; i >= 0; i -= 1) {
      parts.push(`L${ctx.xCenter(i)},${ctx.y(band[i]![0])}`);
    }
    hitPath = `${parts.join(' ')} Z`;
  }

  return (
    <>
      {hitPath && (
        <path
          d={hitPath}
          fill="transparent"
          style={{ cursor: 'pointer' }}
          onClick={onClick}
        />
      )}
      <SeriesContext.Provider value={{ dataKey, seed, dimmed }}>
        {children}
      </SeriesContext.Provider>
    </>
  );
}

export function Area(props: AreaProps) {
  return <CartesianSeries part="Area" kind="area" {...props} />;
}

export function Line(props: LineProps) {
  return <CartesianSeries part="Line" kind="line" {...props} />;
}
