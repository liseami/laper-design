/**
 * [INPUT]: React, framer-motion, SPRING from ../../motion, co-located ./SegmentedControl.css
 * [OUTPUT]: SegmentedControl component and SegmentedControlProps / SegmentItem / SegmentIcon types
 * [POS]: packages/laper-design/src/primitives/SegmentedControl/index.tsx — spring-sliding segmented control with adaptive icon-only fitting
 * [PROTOCOL]: Update this header on change.
 */

import React, {
  useRef,
  useState,
  useLayoutEffect,
  useMemo,
  useCallback,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { motion } from 'framer-motion';
import { SPRING as SPRING_TOKENS } from '../../motion';
import './SegmentedControl.css';

const DESIGN = {
  TRACK_HEIGHT: 1.75,
  SLIDER_HEIGHT: 1.375,
  TRACK_PADDING: 0.125,
  SPRING: SPRING_TOKENS.panel,
  INACTIVE_OPACITY: 0.6,
  ACTIVE_OPACITY: 1,
  ICON_SIZE: 14,
} as const;

type CssVars = CSSProperties & Record<string, string | number>;

export type SegmentIcon =
  | React.ComponentType<{ size?: number | string; className?: string }>
  | React.ReactElement<{ size?: number | string; className?: string }>;

export interface SegmentItem {
  value: string | number;
  label?: ReactNode;
  icon?: SegmentIcon;
  disabled?: boolean;
  lockHint?: string;
  badge?: number | string | boolean | null;
}

export interface SegmentedControlProps {
  items?: SegmentItem[];
  value?: string | number;
  onChange?: (value: string | number) => void;
  className?: string;
  style?: CSSProperties;
  fullWidth?: boolean;
  iconOnly?: boolean;
  activeShowLabel?: boolean;
  /** Automatically collapse to icon-only mode when all labels cannot fit in the track */
  fit?: boolean;
}

const SegmentedControl = ({
  items = [],
  value,
  onChange,
  className = '',
  style = {},
  fullWidth = false,
  iconOnly = false,
  activeShowLabel = false,
  fit = false,
}: SegmentedControlProps) => {
  const buttonsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const canFit = fit && items.length > 0 && items.every((item) => item.icon);
  const [squeezed, setSqueezed] = useState(false);
  const squeezedRef = useRef(false);
  const naturalWidthRef = useRef(0);

  useLayoutEffect(() => {
    squeezedRef.current = false;
    setSqueezed(false);
  }, [items]);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!canFit || !track) return undefined;
    const check = () => {
      if (!squeezedRef.current) naturalWidthRef.current = track.scrollWidth;
      const next = naturalWidthRef.current > track.clientWidth + 1;
      if (next === squeezedRef.current) return;
      squeezedRef.current = next;
      setSqueezed(next);
    };
    check();
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : null;
    ro?.observe(track);
    return () => ro?.disconnect();
  }, [canFit, items, squeezed]);

  const effectiveIconOnly = iconOnly || (canFit && squeezed);
  const effectiveActiveShowLabel = activeShowLabel && !(canFit && squeezed);
  const [sliderMetrics, setSliderMetrics] = useState({ left: 0, width: 0 });

  const currentIndex = useMemo(
    () => items.findIndex((item) => item.value === value),
    [items, value],
  );

  const effectiveIndex =
    currentIndex === -1 && items.length > 0 ? 0 : currentIndex;

  useLayoutEffect(() => {
    const measureAndUpdate = () => {
      const currentButton =
        effectiveIndex !== -1 ? buttonsRef.current[effectiveIndex] : null;
      if (!currentButton) return;

      const newLeft = currentButton.offsetLeft;
      const newWidth = currentButton.offsetWidth;

      setSliderMetrics((prev) => {
        if (prev.left === newLeft && prev.width === newWidth) return prev;
        return { left: newLeft, width: newWidth };
      });
    };

    measureAndUpdate();

    const timer = setTimeout(measureAndUpdate, 350);
    const target =
      effectiveIndex !== -1 ? buttonsRef.current[effectiveIndex] : null;
    const ro =
      target && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(measureAndUpdate)
        : null;
    if (ro && target) ro.observe(target);
    return () => {
      clearTimeout(timer);
      ro?.disconnect();
    };
  }, [effectiveIndex, items, effectiveIconOnly]);

  const trackStyle = useMemo(
    () => ({
      padding: `${DESIGN.TRACK_PADDING}rem`,
      height: `${DESIGN.TRACK_HEIGHT}rem`,
      ...style,
    }),
    [style],
  );

  const sliderStyle = useMemo(
    () => ({
      height: `${DESIGN.SLIDER_HEIGHT}rem`,
      top: '50%',
      transform: 'translateY(-50%)',
    }),
    [],
  );

  const showSlider = effectiveIndex !== -1 && sliderMetrics.width > 0;

  const containerClassName = useMemo(() => {
    const base = 'relative border border-border bg-sidebar rounded-2xl';
    return fullWidth
      ? `${base} flex w-full ${className}`
      : `${base} inline-flex ${className}`;
  }, [fullWidth, className]);

  return (
    <div ref={trackRef} className={containerClassName} style={trackStyle}>
      {showSlider && (
        <motion.div
          className="segment-slider absolute pointer-events-none rounded-2xl"
          initial={false}
          animate={{
            left: sliderMetrics.left,
            width: sliderMetrics.width,
          }}
          transition={DESIGN.SPRING}
          style={sliderStyle}
        />
      )}

      {items.map((item, index) => (
        <SegmentButton
          key={item.value}
          item={item}
          index={index}
          isActive={index === effectiveIndex}
          buttonsRef={buttonsRef}
          onChange={onChange}
          fullWidth={fullWidth}
          iconOnly={effectiveIconOnly}
          activeShowLabel={effectiveActiveShowLabel}
        />
      ))}
    </div>
  );
};

interface SegmentButtonProps {
  item: SegmentItem;
  index: number;
  isActive: boolean;
  buttonsRef: React.MutableRefObject<Array<HTMLButtonElement | null>>;
  onChange?: (value: string | number) => void;
  fullWidth?: boolean;
  iconOnly?: boolean;
  activeShowLabel?: boolean;
}

const SegmentButton = React.memo(
  ({
    item,
    index,
    isActive,
    buttonsRef,
    onChange,
    fullWidth = false,
    iconOnly = false,
    activeShowLabel = false,
  }: SegmentButtonProps) => {
    const isDisabled = Boolean(item.disabled);

    const buttonStyle = useMemo<CssVars>(
      () => ({
        '--btn-color': isActive ? 'var(--foreground)' : 'var(--muted-foreground)',
        '--btn-opacity': isDisabled
          ? 0.35
          : isActive
            ? DESIGN.ACTIVE_OPACITY
            : DESIGN.INACTIVE_OPACITY,
        '--btn-hover-opacity': isDisabled ? 0.35 : DESIGN.ACTIVE_OPACITY,
      }),
      [isActive, isDisabled],
    );

    const handleClick = useCallback(() => {
      if (isDisabled) return;
      onChange?.(item.value);
    }, [onChange, item.value, isDisabled]);

    const iconElement = useMemo(() => {
      if (!item.icon) return null;
      const Icon = item.icon;
      if (React.isValidElement(Icon)) {
        return React.cloneElement(Icon, {
          size: Icon.props.size ?? DESIGN.ICON_SIZE,
        });
      }
      const IconComponent = Icon as React.ComponentType<{
        size?: number | string;
        className?: string;
      }>;
      return <IconComponent size={DESIGN.ICON_SIZE} />;
    }, [item.icon]);

    const buttonClassName = useMemo(() => {
      const base =
        'segment-btn relative z-10 flex items-center justify-center gap-1.5 h-full px-3 text-sm font-medium whitespace-nowrap border-0 bg-transparent transition-opacity duration-200';
      const cursor = isDisabled ? 'cursor-not-allowed' : 'cursor-pointer';
      return fullWidth ? `${base} ${cursor} flex-1` : `${base} ${cursor}`;
    }, [fullWidth, isDisabled]);

    const showLabel = !iconOnly;
    const foldLabel = iconOnly && activeShowLabel;
    const showBadge =
      item.badge != null && item.badge !== 0 && item.badge !== false;

    return (
      <button
        type="button"
        ref={(el) => {
          buttonsRef.current[index] = el;
        }}
        onClick={handleClick}
        aria-disabled={isDisabled}
        title={
          item.lockHint ||
          (iconOnly && !foldLabel && typeof item.label === 'string'
            ? item.label
            : undefined)
        }
        aria-label={
          iconOnly && !foldLabel && typeof item.label === 'string'
            ? item.label
            : undefined
        }
        className={buttonClassName}
        style={buttonStyle}
      >
        {iconElement}
        {showLabel && item.label && <span>{item.label}</span>}
        {foldLabel && item.label && (
          <span
            className="segment-label"
            data-open={isActive ? '' : undefined}
            aria-hidden={!isActive}
          >
            <span>{item.label}</span>
          </span>
        )}
        {showBadge && (
          <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full bg-foreground text-background text-[11px] font-number leading-none tabular-nums shadow-sm">
            {item.badge}
          </span>
        )}
      </button>
    );
  },
);

SegmentButton.displayName = 'SegmentButton';

export { SegmentedControl };
export default SegmentedControl;
