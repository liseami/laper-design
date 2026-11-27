/**
 * [INPUT]: React, createPortal, laperColorsSortedByHue / getNearestColor from ../tokens, cn from ../utils, EASE_CSS from ../motion
 * [OUTPUT]: HoneycombColorPicker 37-color radial honeycomb spectrum picker, HoneycombColorPickerProps, HoneycombColorPickerLabels
 * [POS]: packages/laper-design/src/signature/HoneycombColorPicker.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getNearestColor, laperColorsSortedByHue, type LaperColor } from '../tokens';
import { cn } from '../utils';
import { EASE_CSS } from '../motion';

interface HoneycombCoord {
  x: number;
  y: number;
  ring: number;
}

function generateHoneycombGrid(count: number): HoneycombCoord[] {
  const coords: HoneycombCoord[] = [];
  const RADIUS = 18;
  const SQRT3 = Math.sqrt(3);

  const axialToCartesian = (q: number, r: number): { x: number; y: number } => ({
    x: q * (3 / 2) * RADIUS,
    y: (r * SQRT3 + q * (SQRT3 / 2)) * RADIUS,
  });

  coords.push({ ...axialToCartesian(0, 0), ring: 0 });
  if (count === 1) return coords;

  const directions = [
    { dq: 1, dr: 0 },
    { dq: 0, dr: 1 },
    { dq: -1, dr: 1 },
    { dq: -1, dr: 0 },
    { dq: 0, dr: -1 },
    { dq: 1, dr: -1 },
  ];

  let ring = 1;
  let placedCount = 1;

  while (placedCount < count) {
    let q = 0;
    let r = -ring;

    for (let side = 0; side < 6 && placedCount < count; side++) {
      for (let step = 0; step < ring && placedCount < count; step++) {
        const pos = axialToCartesian(q, r);
        coords.push({ ...pos, ring });
        placedCount++;
        const dir = directions[side]!;
        q += dir.dq;
        r += dir.dr;
      }
    }
    ring++;
  }

  return coords;
}

const SORTED_COLORS = laperColorsSortedByHue;
const HONEYCOMB_GRID = generateHoneycombGrid(SORTED_COLORS.length);
const SIZE = 20;

const CONIC_GRADIENT = (() => {
  const stops = SORTED_COLORS.map((color, index) => {
    const percent = (index / SORTED_COLORS.length) * 100;
    return `${color.hex} ${percent}%`;
  });
  if (SORTED_COLORS[0]) {
    stops.push(`${SORTED_COLORS[0].hex} 100%`);
  }
  return `conic-gradient(from 0deg, ${stops.join(', ')})`;
})();

const CONTAINER_DIAMETER = (() => {
  const maxX = Math.max(...HONEYCOMB_GRID.map((c) => Math.abs(c.x)));
  const maxY = Math.max(...HONEYCOMB_GRID.map((c) => Math.abs(c.y)));
  const padding = 60;
  return Math.max(maxX * 2 + padding, maxY * 2 + padding);
})();

const COLOR_SHADOWS: Record<string, string> = {};
SORTED_COLORS.forEach((color) => {
  COLOR_SHADOWS[color.hex] = `0 0 12px 3px ${color.hex}66, 0 0 6px 1.5px ${color.hex}44`;
});

const hashString = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  }
  return h >>> 0;
};

const seededRandom = (seed: number): number => {
  let t = seed + 0x6d2b79f5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

interface BreatheParams {
  duration: string;
  delay: string;
  minScale: string;
}

const DEFAULT_BREATHE: BreatheParams = { duration: '3.600', delay: '0.000', minScale: '0.950' };
const BREATHE_PARAMS: Record<string, BreatheParams> = {};
SORTED_COLORS.forEach((color) => {
  const baseSeed = hashString(color.hex);
  const r1 = seededRandom(baseSeed);
  const r2 = seededRandom(baseSeed + 1);
  const r3 = seededRandom(baseSeed + 2);
  BREATHE_PARAMS[color.hex] = {
    duration: (2.8 + r1 * 2.2).toFixed(3),
    delay: (-(r2 * 4)).toFixed(3),
    minScale: (0.94 + r3 * 0.03).toFixed(3),
  };
});

function ensureHoneycombKeyframes() {
  if (typeof document === 'undefined' || document.getElementById('honeycomb-color-picker-keyframes')) return;
  const styleEl = document.createElement('style');
  styleEl.id = 'honeycomb-color-picker-keyframes';
  styleEl.textContent = `
    @keyframes honeycomb-breathe {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(var(--breathe-min, 0.95)); }
    }
    @keyframes honeycomb-lens-expand {
      0% { transform: scale(0.1) rotate(0deg); opacity: 0; }
      100% { transform: scale(1) rotate(360deg); opacity: 1; }
    }
    @keyframes honeycomb-color-appear {
      0% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
      100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
    }
  `;
  document.head.appendChild(styleEl);
}

interface ColorCircleProps {
  color: LaperColor;
  label: string;
  position: HoneycombCoord;
  isSelected: boolean;
  onClick: (hex: string) => void;
  disabled: boolean;
  ring: number;
  appearDelay: number;
}

const ColorCircle = memo(
  ({ color, label, position, isSelected, onClick, disabled, ring, appearDelay }: ColorCircleProps) => {
    const [isHovered, setIsHovered] = useState(false);
    const baseZIndex = 50 - ring;
    const breathe = BREATHE_PARAMS[color.hex] ?? DEFAULT_BREATHE;

    const handleMouseEnter = useCallback(() => {
      if (!disabled) setIsHovered(true);
    }, [disabled]);

    const handleMouseLeave = useCallback(() => {
      if (!disabled) setIsHovered(false);
    }, [disabled]);

    const handleClick = useCallback(() => {
      if (!disabled) onClick(color.hex);
    }, [disabled, onClick, color.hex]);

    const wrapperStyle = useMemo<React.CSSProperties>(
      () => ({
        left: `calc(50% + ${position.x}px)`,
        top: `calc(50% + ${position.y}px)`,
        animation: `honeycomb-color-appear 0.6s ${EASE_CSS.settle} ${appearDelay}s both`,
        zIndex: isHovered ? 100 : baseZIndex,
      }),
      [position.x, position.y, appearDelay, isHovered, baseZIndex],
    );

    const breatheStyle = useMemo<React.CSSProperties>(
      () =>
        ({
          animation: `honeycomb-breathe ${breathe.duration}s ease-in-out ${breathe.delay}s infinite`,
          '--breathe-min': breathe.minScale,
          animationPlayState: isHovered ? 'paused' : 'running',
          width: SIZE * 2.6,
          height: SIZE * 2.6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transformOrigin: 'center center',
        }) as React.CSSProperties,
      [breathe.duration, breathe.delay, breathe.minScale, isHovered],
    );

    const circleStyle = useMemo<React.CSSProperties>(
      () => ({
        width: isHovered ? SIZE * 2.6 : SIZE * 2,
        height: isHovered ? SIZE * 2.6 : SIZE * 2,
        backgroundColor: color.hex,
        boxShadow: COLOR_SHADOWS[color.hex],
      }),
      [isHovered, color.hex],
    );

    return (
      <button
        type="button"
        className="laper-honeycomb-cell absolute will-change-transform bg-transparent border-0 p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        style={wrapperStyle}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        aria-label={label}
        disabled={disabled}
      >
        <div
          className="laper-honeycomb-cell will-change-transform motion-reduce:!animate-none"
          style={breatheStyle}
        >
          <div
            className={cn(
              'rounded-full cursor-pointer flex items-center justify-center relative',
              'transition-[width,height,box-shadow,opacity] duration-300 ease-out',
              disabled && 'cursor-not-allowed opacity-50',
            )}
            style={circleStyle}
          >
            {isSelected && (
              <div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  boxShadow: `
                    0 0 0 2px var(--background),
                    0 0 8px 4px color-mix(in srgb, var(--foreground) 30%, transparent),
                    0 0 16px 6px color-mix(in srgb, var(--foreground) 15%, transparent)
                  `,
                }}
              />
            )}
          </div>
        </div>
      </button>
    );
  },
  (prevProps, nextProps) =>
    prevProps.color.hex === nextProps.color.hex &&
    prevProps.label === nextProps.label &&
    prevProps.isSelected === nextProps.isSelected &&
    prevProps.disabled === nextProps.disabled &&
    prevProps.position.x === nextProps.position.x &&
    prevProps.position.y === nextProps.position.y,
);

ColorCircle.displayName = 'ColorCircle';

export interface HoneycombColorPickerLabels {
  /** Fallback label when selectedColor is empty or unrecognized (default: "Custom") */
  customColor?: string;
  /** Optional localized names keyed by LaperColor.i18nKey or LaperColor.id */
  colorNames?: Record<string, string>;
}

export interface HoneycombColorPickerProps {
  selectedColor?: string;
  onChange?: (hex: string) => void;
  disabled?: boolean;
  labels?: HoneycombColorPickerLabels;
  className?: string;
}

const HoneycombColorPickerBase = ({
  selectedColor,
  onChange,
  disabled = false,
  labels,
  className,
}: HoneycombColorPickerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState<{ x: number; y: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ensureHoneycombKeyframes();
  }, []);

  const calculatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const triggerRect = triggerRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const margin = 16;

    let x = triggerRect.left;
    let y = triggerRect.bottom + 8;

    if (x + CONTAINER_DIAMETER > viewportWidth - margin) {
      x = viewportWidth - CONTAINER_DIAMETER - margin;
    }
    if (x < margin) {
      x = margin;
    }
    if (y + CONTAINER_DIAMETER > viewportHeight - margin) {
      y = triggerRect.top - CONTAINER_DIAMETER - 8;
    }
    if (y < margin) {
      y = margin;
    }

    setDropdownPosition({ x, y });
  }, []);

  useLayoutEffect(() => {
    if (isOpen) {
      calculatePosition();
      setIsAnimating(true);
    } else {
      setIsAnimating(false);
      setDropdownPosition(null);
    }
  }, [isOpen, calculatePosition]);

  useEffect(() => {
    if (!isOpen) return;
    window.addEventListener('resize', calculatePosition);
    window.addEventListener('scroll', calculatePosition, true);
    return () => {
      window.removeEventListener('resize', calculatePosition);
      window.removeEventListener('scroll', calculatePosition, true);
    };
  }, [isOpen, calculatePosition]);

  const colorCells = useMemo(
    () =>
      SORTED_COLORS.map((color, index) => ({
        color,
        position: HONEYCOMB_GRID[index]!,
      })).sort((a, b) => b.position.ring - a.position.ring),
    [],
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (triggerRef.current?.contains(e.target as Node)) return;
      if (dropdownRef.current?.contains(e.target as Node)) return;
      setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleColorSelect = useCallback(
    (hex: string) => {
      onChange?.(hex);
      setIsOpen(false);
    },
    [onChange],
  );

  const containerStyle = useMemo<React.CSSProperties>(
    () => ({
      width: `${CONTAINER_DIAMETER}px`,
      height: `${CONTAINER_DIAMETER}px`,
      boxShadow: 'var(--shadow-xl)',
      animation: isAnimating ? `honeycomb-lens-expand 0.8s ${EASE_CSS.settle} both` : 'none',
    }),
    [isAnimating],
  );

  const resolveColorName = useCallback(
    (colorInfo: LaperColor) =>
      labels?.colorNames?.[colorInfo.i18nKey] ??
      labels?.colorNames?.[colorInfo.id] ??
      colorInfo.name,
    [labels],
  );

  const selectedColorName = useMemo<string>(() => {
    if (!selectedColor) return labels?.customColor ?? 'Custom';
    const colorInfo = getNearestColor(selectedColor);
    if (!colorInfo) return labels?.customColor ?? 'Custom';
    return resolveColorName(colorInfo);
  }, [selectedColor, labels?.customColor, resolveColorName]);

  const dropdownStyle = useMemo<React.CSSProperties>(
    () => ({
      position: 'fixed',
      left: `${dropdownPosition?.x ?? 0}px`,
      top: `${dropdownPosition?.y ?? 0}px`,
      zIndex: 9999,
    }),
    [dropdownPosition],
  );

  return (
    <div className={cn('relative', className)}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        disabled={disabled}
        className={cn(
          'inline-flex items-center justify-center gap-2 cursor-pointer',
          'h-10 px-5 rounded-full',
          'bg-background text-foreground border border-border relative overflow-hidden shadow-sm hover:bg-accent',
          'transition-[background-color,border-color,box-shadow,transform] duration-200',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
          disabled && 'opacity-50 cursor-not-allowed',
        )}
      >
        <div
          className="w-5 h-5 rounded-full flex-shrink-0 shadow-sm"
          style={{ backgroundColor: selectedColor }}
        />
        <span className="text-sm font-medium text-foreground">{selectedColorName}</span>
      </button>

      {isOpen &&
        dropdownPosition &&
        typeof document !== 'undefined' &&
        createPortal(
          <div ref={dropdownRef} style={dropdownStyle}>
            <div
              className="laper-honeycomb-cell rounded-full bg-black will-change-transform relative"
              style={containerStyle}
            >
              <div
                className="absolute -inset-1 rounded-full pointer-events-none"
                style={{
                  background: CONIC_GRADIENT,
                  WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  WebkitMaskComposite: 'xor',
                  mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  maskComposite: 'exclude',
                  padding: '4px',
                  opacity: 0.7,
                }}
              />
              <div className="relative w-full h-full">
                {colorCells.map(({ color, position }) => {
                  const appearDelay = 0.5 + position.ring * 0.025;
                  return (
                    <ColorCircle
                      key={color.hex}
                      color={color}
                      label={resolveColorName(color)}
                      position={position}
                      isSelected={color.hex === selectedColor}
                      onClick={handleColorSelect}
                      disabled={disabled}
                      ring={position.ring}
                      appearDelay={appearDelay}
                    />
                  );
                })}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export const HoneycombColorPicker = memo(HoneycombColorPickerBase);
HoneycombColorPicker.displayName = 'HoneycombColorPicker';

export default HoneycombColorPicker;
