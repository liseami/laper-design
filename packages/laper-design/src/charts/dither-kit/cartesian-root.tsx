/**
 * [INPUT]: react · ./chart-context · ./common-context · ./dither-paint · ./lib · ./scales · ./use-chart-dimensions
 * [OUTPUT]: CartesianRootProps · CartesianChartBaseProps · CartesianRoot
 * [POS]: packages/laper-design/src/charts/dither-kit/cartesian-root.tsx — structural root for Area/Line/Bar charts
 * [SOURCE]: vendored from Boring-Software-Inc/dither-kit @5ac0029 (MIT) — https://github.com/Boring-Software-Inc/dither-kit · see ./VENDOR.md
 * [PROTOCOL]: Update this header on change.
 */

import {
  Children,
  type ComponentType,
  isValidElement,
  type ReactNode,
  useId,
  useMemo,
} from 'react';
import {
  type CartesianChartType,
  type ChartConfig,
  ChartContext,
  type ChartMargins,
  useChartController,
} from './chart-context';
import { CommonChartContext } from './common-context';
import type { BloomInput } from './dither-paint';
import { cn } from './lib';
import type { ChartDataRow, StackType } from './scales';
import { useChartDimensions } from './use-chart-dimensions';

const DEFAULT_MARGINS: ChartMargins = {
  top: 10,
  right: 12,
  bottom: 22,
  left: 36,
};

function layerOf(node: ReactNode): string {
  if (!isValidElement(node) || typeof node.type === 'string') return 'svg';
  return (node.type as { chartLayer?: string }).chartLayer ?? 'svg';
}

export interface CartesianChartBaseProps {
  data: readonly ChartDataRow[];
  config: ChartConfig;
  children?: ReactNode;
  stackType?: StackType;
  margins?: Partial<ChartMargins>;
  className?: string;
  animate?: boolean;
  animationDuration?: number;
  replayToken?: string | number;
  interactive?: boolean;
  markerIndex?: number | null;
  hovered?: boolean;
  bloom?: BloomInput;
  bloomOnHover?: boolean;
  onHoverChange?: (index: number | null) => void;
  defaultSelectedDataKey?: string | null;
  onSelectionChange?: (key: string | null) => void;
  ariaLabel?: string;
  ariaDescription?: string;
}

export interface CartesianRootProps extends CartesianChartBaseProps {
  chartType: CartesianChartType;
  Canvas: ComponentType;
}

export function CartesianRoot({
  chartType,
  Canvas,
  data,
  config,
  children,
  stackType = 'default',
  margins: marginsProp,
  className,
  animate = true,
  animationDuration = 900,
  replayToken = 0,
  interactive = true,
  markerIndex = null,
  hovered = false,
  bloom = 'off',
  bloomOnHover = false,
  onHoverChange,
  defaultSelectedDataKey = null,
  onSelectionChange,
  ariaLabel,
  ariaDescription,
}: CartesianRootProps) {
  const { ref, size } = useChartDimensions();
  const descriptionId = useId();
  const marginTop = marginsProp?.top ?? DEFAULT_MARGINS.top;
  const marginRight = marginsProp?.right ?? DEFAULT_MARGINS.right;
  const marginBottom = marginsProp?.bottom ?? DEFAULT_MARGINS.bottom;
  const marginLeft = marginsProp?.left ?? DEFAULT_MARGINS.left;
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

  const ctx = useChartController({
    chartType,
    data,
    config,
    stackType,
    dimensions: size,
    margins,
    animate,
    animationDuration,
    replayToken,
    markerIndex,
    hovered,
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

  const onMove = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = clientX - rect.left - margins.left;
    const index = ctx.indexAtX(px);
    ctx.setHoverIndex(index);
    ctx.setCursorX(clientX - rect.left);
    onHoverChange?.(index);
  };

  return (
    <ChartContext.Provider value={ctx}>
      <CommonChartContext.Provider value={ctx.common}>
        <div
          ref={ref}
          data-slot="dither-chart"
          className={cn('relative h-full w-full', className)}
          onPointerEnter={() => ctx.setMouseInChart(true)}
          onPointerMove={interactive ? (e) => onMove(e.clientX) : undefined}
          onPointerLeave={() => {
            ctx.setMouseInChart(false);
            ctx.setHoverIndex(null);
            onHoverChange?.(null);
          }}
        >
          {ariaDescription && (
            <span id={descriptionId} className="sr-only">
              {ariaDescription}
            </span>
          )}
          {ctx.ready && backChildren.length > 0 && (
            <svg
              width={size.width}
              height={size.height}
              className="absolute inset-0 overflow-visible"
              aria-hidden
              role="presentation"
            >
              <g transform={`translate(${margins.left},${margins.top})`}>{backChildren}</g>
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
    </ChartContext.Provider>
  );
}
