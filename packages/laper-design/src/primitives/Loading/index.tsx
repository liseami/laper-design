/**
 * [INPUT]: React, co-located ./loading.css (compositor-thread laper-spin & laper-beat keyframes)
 * [OUTPUT]: Loading, LoadingBlock, InlineLoading, BeatLoading and their prop types
 * [POS]: packages/laper-design/src/primitives/Loading/index.tsx — unified loading indicator family
 * [PROTOCOL]: Update this header on change.
 */

import './loading.css';

const SIZE_MAP = {
  sm: 20,
  md: 32,
  lg: 48,
  xl: 64,
} as const;

export type LoadingSize = keyof typeof SIZE_MAP;

export interface LoadingProps {
  size?: LoadingSize;
  width?: number;
  height?: number;
  color?: string;
  className?: string;
}

export const Loading = ({
  size = 'md',
  width,
  height,
  color = 'var(--primary)',
  className = '',
}: LoadingProps) => {
  const px = width || height || SIZE_MAP[size] || SIZE_MAP.md;
  const stroke = Math.max(2, Math.round(px / 12));
  const radius = (px - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashArray = `${circumference / 4} ${(circumference * 3) / 4}`;

  return (
    <div
      className={`inline-flex items-center justify-center ${className}`}
      style={{ width: px, height: px }}
    >
      <div
        className="laper-spin"
        style={{
          width: '100%',
          height: '100%',
        }}
      >
        <svg
          width={px}
          height={px}
          viewBox={`0 0 ${px} ${px}`}
          style={{ display: 'block' }}
        >
          <circle
            cx={px / 2}
            cy={px / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={dashArray}
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
};

export interface LoadingBlockProps {
  size?: LoadingSize;
  color?: string;
  className?: string;
}

export const LoadingBlock = ({
  size = 'md',
  color,
  className = '',
}: LoadingBlockProps) => (
  <div className={`flex items-center justify-center py-12 ${className}`}>
    <Loading size={size} color={color} />
  </div>
);

export interface InlineLoadingProps {
  color?: string;
  size?: number;
}

export const InlineLoading = ({
  color = 'currentColor',
  size = 16,
}: InlineLoadingProps) => {
  const stroke = 2;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashArray = `${circumference / 3} ${(circumference * 2) / 3}`;

  return (
    <span className="inline-flex">
      <span
        className="inline-flex laper-spin"
        style={{ animationDuration: '600ms' }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="block"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={dashArray}
            strokeLinecap="round"
          />
        </svg>
      </span>
    </span>
  );
};

export interface BeatLoadingProps {
  count?: number;
  size?: number;
  gap?: number;
  color?: string;
  duration?: number;
}

export const BeatLoading = ({
  count = 3,
  size = 4,
  gap = 3,
  color = 'currentColor',
  duration = 0.8,
}: BeatLoadingProps) => {
  const bars = Array.from({ length: count });
  return (
    <div
      style={{
        display: 'inline-flex',
        gap,
        alignItems: 'center',
        height: size * 4,
      }}
    >
      {bars.map((_, i) => (
        <span
          key={i}
          style={{
            display: 'inline-block',
            width: size,
            height: size * 4,
            background: color,
            borderRadius: size / 2,
            animation: `laper-beat ${duration}s ease-in-out ${i * 0.15}s infinite`,
            willChange: 'transform',
            transformOrigin: 'center',
          }}
        />
      ))}
    </div>
  );
};

export default Loading;
