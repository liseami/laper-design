/**
 * [INPUT]: React (useState, useEffect, useMemo)
 * [OUTPUT]: AnimatedSpinner component and AnimatedSpinnerProps / AnimatedSpinnerType types
 * [POS]: packages/laper-design/src/primitives/AnimatedSpinner.tsx — Unicode character-frame spinner for inline connection/sync indicators
 * [PROTOCOL]: Update this header on change.
 */

import { useState, useEffect, useMemo } from 'react';

const ANIMATION_SEQUENCES = {
  connecting: {
    frames: ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'],
    interval: 80,
  },
  syncing: {
    frames: ['✾', '❀', '✿', '❁', '❃'],
    interval: 200,
  },
  uploading: {
    frames: ['✽', '✻', '✶', '✢', '✶', '✻', '✽'],
    interval: 150,
  },
} as const;

export type AnimatedSpinnerType = keyof typeof ANIMATION_SEQUENCES;

export interface AnimatedSpinnerProps {
  type?: AnimatedSpinnerType;
  className?: string;
}

const AnimatedSpinner = ({
  type = 'connecting',
  className = '',
}: AnimatedSpinnerProps) => {
  const config = useMemo(
    () => ANIMATION_SEQUENCES[type] || ANIMATION_SEQUENCES.connecting,
    [type],
  );
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % config.frames.length);
    }, config.interval);

    return () => clearInterval(timer);
  }, [config]);

  return (
    <span className={`inline-block font-mono ${className}`} aria-hidden="true">
      {config.frames[frameIndex]}
    </span>
  );
};

export { AnimatedSpinner };
export default AnimatedSpinner;
