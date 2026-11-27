/**
 * [INPUT]: React, ./useStreamReveal, cn from ../../utils, co-located ./StreamText.css
 * [OUTPUT]: StreamText live/self-timed streaming text primitive and StreamTextProps
 * [POS]: packages/laper-design/src/ai/StreamText/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import { cn } from '../../utils';
import { useStreamReveal } from './useStreamReveal';
import './StreamText.css';

const DEFAULT_CHARS_PER_TICK = 2;
const DEFAULT_TICK_MS = 9;
const DEFAULT_BLUR_TAIL = 6;

export interface StreamTextProps {
  /** Text to display; grows incrementally when live is true */
  text: string;
  /** Live token-stream mode (disables internal timer) */
  live?: boolean;
  /** Whether the live stream is still active (default: true) */
  streaming?: boolean;
  /** Self-timed mode: characters revealed per tick */
  charsPerTick?: number;
  /** Self-timed mode: interval between ticks in ms */
  tickMs?: number;
  /** Trailing character count rendered with soft blur frontier */
  blurTail?: number;
  /** Render the trailing caret */
  caret?: boolean;
  className?: string;
  /** Self-timed mode: fired on each reveal tick */
  onProgress?: () => void;
  /** Self-timed mode: fired once when reveal completes */
  onDone?: () => void;
}

export const StreamText = ({
  text,
  live = false,
  streaming: liveStreaming = true,
  charsPerTick = DEFAULT_CHARS_PER_TICK,
  tickMs = DEFAULT_TICK_MS,
  blurTail = DEFAULT_BLUR_TAIL,
  caret = true,
  className,
  onProgress,
  onDone,
}: StreamTextProps) => {
  const count = useStreamReveal(text, { enabled: !live, charsPerTick, tickMs, onProgress, onDone });

  const streaming = live ? liveStreaming : count < text.length;
  const shown = live ? text : text.slice(0, count);
  const split = streaming ? Math.max(0, shown.length - blurTail) : shown.length;

  return (
    <span className={className}>
      {shown.slice(0, split)}
      {split < shown.length && <span className="stream-text-tail">{shown.slice(split)}</span>}
      {caret && <span aria-hidden className={cn('stream-text-caret', streaming && 'is-streaming')} />}
    </span>
  );
};

export default StreamText;
