/**
 * [INPUT]: React
 * [OUTPUT]: KeyboardKey component and KeyboardKeyProps / KeyboardKeySize types
 * [POS]: packages/laper-design/src/primitives/KeyboardKey.tsx — retro tactile mechanical keycap display badge
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';

const SIZE_MAP = {
  small: {
    minWidth: 'min-w-8',
    height: 'h-8',
    padding: 'px-2',
    fontSize: 'text-xs',
    borderTop: '1px',
    borderBottom: '3px',
  },
  medium: {
    minWidth: 'min-w-10',
    height: 'h-10',
    padding: 'px-3',
    fontSize: 'text-sm',
    borderTop: '1.5px',
    borderBottom: '4.5px',
  },
  large: {
    minWidth: 'min-w-12',
    height: 'h-12',
    padding: 'px-4',
    fontSize: 'text-base',
    borderTop: '2px',
    borderBottom: '6px',
  },
} as const;

export type KeyboardKeySize = keyof typeof SIZE_MAP;

export interface KeyboardKeyProps {
  label: React.ReactNode;
  size?: KeyboardKeySize;
  className?: string;
}

const KeyboardKey = ({
  label,
  size = 'medium',
  className = '',
}: KeyboardKeyProps) => {
  const sizeConfig = SIZE_MAP[size] || SIZE_MAP.medium;

  return (
    <div
      className={`inline-flex items-center justify-center ${sizeConfig.minWidth} ${sizeConfig.height} ${sizeConfig.padding} ${sizeConfig.fontSize} font-medium rounded-xl select-none ${className}`}
      style={{
        backgroundColor: 'var(--accent)',
        borderTop: `${sizeConfig.borderTop} solid var(--primary)`,
        borderLeft: `${sizeConfig.borderTop} solid var(--primary)`,
        borderRight: `${sizeConfig.borderTop} solid var(--primary)`,
        borderBottom: `${sizeConfig.borderBottom} solid var(--primary)`,
        color: 'var(--primary)',
        boxShadow:
          'inset 0 -1px 0 color-mix(in srgb, var(--primary) 10%, transparent), 0 1px 2px color-mix(in srgb, var(--primary) 15%, transparent)',
      }}
    >
      {label}
    </div>
  );
};

export { KeyboardKey };
export default KeyboardKey;
