/**
 * [INPUT]: react · ./chart-context · ./common-context · ./dither-paint · ./lib · ./polar · ./polar-context · ./scales · ./use-chart-dimensions
 * [OUTPUT]: PolarRootProps · PolarChartBaseProps · PolarRoot
 * [POS]: packages/laper-design/src/charts/dither-kit/polar-root.tsx — structural root for Pie/Donut/Radar charts
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

'use client';

import {
  Children,
  type ComponentType,
  isValidElement,
  type ReactNode,
  useId,
  useMemo,
} from 'react';
import type { ChartConfig, ChartMargins } from './chart-context';
import { CommonChartContext } from './common-context';
import type { BloomInput } from './dither-paint';
import { cn } from './lib';
import { axisAtAngle, sliceAtAngle } from './polar';
import {
  PolarChartContext,
  type PolarChartType,
  usePolarController,
} from './polar-context';
import type { ChartDataRow } from './scales';
import { useChartDimensions } from './use-chart-dimensions';

const DEFAULT_POLAR_MARGINS: ChartMargins = {
  top: 22,
  right: 14,
  bottom: 14,
  left: 14,
};

function layerOf(node: ReactNode): string {
  if (!isValidElement(node) || typeof node.type === 'string') return 'svg';
  return (node.type as { chartLayer?: string }).chartLayer ?? 'svg';
}

export interface PolarChartBaseProps {
  data: readonly ChartDataRow[];
  config: ChartConfig;
  children?: ReactNode;
  nameKey: string;
  innerRadius?: number;
  margins?: Partial<ChartMargins>;
  className?: string;
  animate?: boolean;
  animationDuration?: number;
  replayToken?: string | number;
  bloom?: BloomInput;
  bloomOnHover?: boolean;
  defaultSelectedDataKey?: string | null;
  onSelectionChange?: (key: string | null) => void;
  ariaLabel?: string;
  ariaDescription?: string;
}

export interface PolarRootProps extends PolarChartBaseProps {
  chartType: PolarChartType;
  Canvas: ComponentType;
  backDecoration?: ReactNode;
  dataKey: string;
}

export function PolarRoot({
  chartType,
  Canvas,
  backDecoration,
  data,
  config,
  children,
  dataKey,
  nameKey,
  innerRadius = 0,
  margins: marginsProp,
  className,
  animate = true,
  animationDuration = 900,
  replayToken = 0,
  bloom = 'off',
  bloomOnHover = false,
  defaultSelectedDataKey = null,
  onSelectionChange,
  ariaLabel,
  ariaDescription,
}: PolarRootProps) {
  const { ref, size } = useChartDimensions();
  const descriptionId = useId();
  const marginTop = marginsProp?.top ?? DEFAULT_POLAR_MARGINS.top;
  const marginRight = marginsProp?.right ?? DEFAULT_POLAR_MARGINS.right;
  const marginBottom = marginsProp?.bottom ?? DEFAULT_POLAR_MARGINS.bottom;
  const marginLeft = marginsProp?.left ?? DEFAULT_POLAR_MARGINS.left;
  const margins = useMemo<ChartMargins>(
    () => ({
      top: marginTop,
      right: marginRight,
      bottom: marginBottom,
      left: marginLeft,
    }),
    [marginTop, marginRight, marginBottom, marginLeft],
  );
  const CanvasLayer = Canvas;

  const ctx = usePolarController({
    chartType,
    data,
    config,
    dataKey,
    nameKey,
    innerRadiusRatio: innerRadius,
    dimensions: size,
    margins,
    animate,
    animationDuration,
    replayToken,
    bloom,
    bloomOnHover,
    defaultSelectedDataKey,
    onSelectionChange,
  });

  const backChildren: ReactNode[] = [];
  const svgChildren: ReactNode[] = [];
  const domChildren: ReactNode[] = [];
  Children.forEach(children, (child) => {
    const layer = layerOf(child);
    if (layer === 'back') backChildren.push(child);
    else if (layer === 'dom') domChildren.push(child);
    else svgChildren.push(child);
  });

  const onMove = (clientX: number, clientY: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = clientX - rect.left - margins.left - ctx.center.x;
    const dy = clientY - rect.top - margins.top - ctx.center.y;
    const angle = Math.atan2(dy, dx);
    const r = Math.hypot(dx, dy);
    if (chartType === 'pie' && ctx.pie) {
      const inside = r <= ctx.outerRadius && r >= ctx.innerRadius;
      const i = inside ? sliceAtAngle(ctx.pie, angle) : -1;
      ctx.setHoverIndex(i >= 0 ? i : null);
    } else if (ctx.radar) {
      ctx.setHoverIndex(axisAtAngle(ctx.radar.axes, angle));
    }
    ctx.setCursor(clientX - rect.left, clientY - rect.top);
  };

  return (
    <PolarChartContext.Provider value={ctx}>
      <CommonChartContext.Provider value={ctx.common}>
        <div
          ref={ref}
          data-slot="dither-chart"
          className={cn('relative h-full w-full', className)}
          onPointerEnter={() => ctx.setMouseInChart(true)}
          onPointerMove={(e) => onMove(e.clientX, e.clientY)}
          onPointerLeave={() => {
            ctx.setMouseInChart(false);
            ctx.setHoverIndex(null);
          }}
        >
          {ariaDescription && (
            <span id={descriptionId} className="sr-only">
              {ariaDescription}
            </span>
          )}
          {ctx.ready && (
            <svg
              width={size.width}
              height={size.height}
              className="absolute inset-0 overflow-visible"
              aria-hidden
              role="presentation"
            >
              <g transform={`translate(${margins.left},${margins.top})`}>
                {backDecoration}
                {backChildren}
              </g>
            </svg>
          )}
          <CanvasLayer />
          {ctx.ready && (
            <svg
              width={size.width}
              height={size.height}
              className="absolute inset-0 overflow-visible"
              role="img"
              aria-label={ariaLabel}
              aria-describedby={ariaDescription ? descriptionId : undefined}
            >
              <g transform={`translate(${margins.left},${margins.top})`}>{svgChildren}</g>
            </svg>
          )}
          {domChildren}
        </div>
      </CommonChartContext.Provider>
    </PolarChartContext.Provider>
  );
}
