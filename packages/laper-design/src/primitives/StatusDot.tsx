/**
 * [INPUT]: React, framer-motion (motion, AnimatePresence, useReducedMotion), EASE from ../motion
 * [OUTPUT]: StatusDot component and StatusDotProps / StatusDotState types
 * [POS]: packages/laper-design/src/primitives/StatusDot.tsx — three-state animated status dot (idle / generating / done)
 * [PROTOCOL]: Update this header on change.
 */

import { memo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { EASE } from '../motion';

const DONE_CLASS = 'bg-tech-green shadow-[0_0_2px_0_var(--tech-green)]';
const IDLE_CLASS = 'border-[1.5px] border-muted-foreground/40 bg-transparent';
const SPIN_CLASS =
  'border-2 border-tech-green/30 border-t-tech-green animate-spin';

export type StatusDotState = 'idle' | 'generating' | 'done';

export interface StatusDotProps {
  state?: StatusDotState;
  size?: string;
  className?: string;
}

function StatusDotImpl({
  state = 'idle',
  size = 'size-2',
  className = '',
}: StatusDotProps) {
  const reduce = useReducedMotion();
  const enter = reduce
    ? { initial: false as const, animate: {}, exit: {} }
    : {
        initial: { opacity: 0, scale: 0.6, filter: 'blur(4px)' },
        animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
        exit: { opacity: 0, scale: 0.6, filter: 'blur(4px)' },
      };

  return (
    <span className={`relative inline-flex ${size} shrink-0 ${className}`}>
      <AnimatePresence mode="wait" initial={false}>
        {state === 'generating' ? (
          <motion.span
            key="gen"
            {...enter}
            transition={{ duration: 0.22, ease: EASE.out }}
            className="absolute inset-0"
          >
            <span className={`absolute inset-0 rounded-full ${SPIN_CLASS}`} />
          </motion.span>
        ) : state === 'done' ? (
          <motion.span
            key="done"
            initial={
              reduce
                ? false
                : { opacity: 0, scale: 0.6, filter: 'blur(4px)' }
            }
            animate={
              reduce
                ? {}
                : { opacity: 1, scale: [1, 1.12, 1], filter: 'blur(0px)' }
            }
            exit={
              reduce ? {} : { opacity: 0, scale: 0.6, filter: 'blur(4px)' }
            }
            transition={{ duration: 0.3, ease: EASE.out }}
            className={`absolute inset-0 rounded-full ${DONE_CLASS}`}
          />
        ) : (
          <motion.span
            key="idle"
            {...enter}
            transition={{ duration: 0.22, ease: EASE.out }}
            className={`absolute inset-0 rounded-full ${IDLE_CLASS}`}
          />
        )}
      </AnimatePresence>
    </span>
  );
}

const StatusDot = memo(StatusDotImpl);
StatusDot.displayName = 'StatusDot';

export { StatusDot };
export default StatusDot;
