/**
 * [INPUT]: framer-motion (motion, Transition) · react · laper-design/utils (isWebKit, RENDER_CAPS)
 * [OUTPUT]: BlurText component + BlurTextProps (word/character staggered reveal; strips heavy blur on WebKit)
 * [POS]: apps/playground/src/vendor/react-bits/BlurText.tsx — playground-only demo, excluded from the laper-design npm package
 * [SOURCE]: adapted from React Bits "Blur Text" by David Haz — https://reactbits.dev/text-animations/blur-text
 *           License: MIT + Commons Clause (see ./NOTICE.md). Never re-export from laper-design.
 * [PROTOCOL]: Update this header on change.
 */

import { motion, type TargetAndTransition, type Transition } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { isWebKit, RENDER_CAPS } from 'laper-design/utils';

export type BlurTextSnapshot = Record<string, string | number>;

export interface BlurTextProps {
  text?: string;
  delay?: number;
  className?: string;
  animateBy?: 'words' | 'characters';
  direction?: 'top' | 'bottom';
  threshold?: number;
  rootMargin?: string;
  animationFrom?: BlurTextSnapshot;
  animationTo?: BlurTextSnapshot[];
  easing?: (t: number) => number;
  onAnimationComplete?: () => void;
  stepDuration?: number;
}

const buildKeyframes = (
  from: BlurTextSnapshot,
  steps: BlurTextSnapshot[],
): TargetAndTransition => {
  const keys = new Set<string>([
    ...Object.keys(from),
    ...steps.flatMap((s) => Object.keys(s)),
  ]);

  const keyframes: Record<string, Array<string | number | undefined>> = {};
  keys.forEach((k) => {
    keyframes[k] = [from[k], ...steps.map((s) => s[k])];
  });
  return keyframes as TargetAndTransition;
};

export const BlurText = ({
  text = '',
  delay = 200,
  className = '',
  animateBy = 'words',
  direction = 'top',
  threshold = 0.1,
  rootMargin = '0px',
  animationFrom,
  animationTo,
  easing = (t) => t,
  onAnimationComplete,
  stepDuration = 0.35,
}: BlurTextProps) => {
  const elements = animateBy === 'words' ? text.split(' ') : text.split('');
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          observer.unobserve(node);
        }
      },
      { threshold, rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  const reduceBlur = isWebKit || !RENDER_CAPS.allowHeavyParticleBlur;

  const defaultFrom = useMemo((): BlurTextSnapshot => {
    if (reduceBlur) {
      return direction === 'top' ? { opacity: 0, y: -24 } : { opacity: 0, y: 24 };
    }
    return direction === 'top'
      ? { filter: 'blur(10px)', opacity: 0, y: -50 }
      : { filter: 'blur(10px)', opacity: 0, y: 50 };
  }, [direction, reduceBlur]);

  const defaultTo = useMemo((): BlurTextSnapshot[] => {
    if (reduceBlur) {
      return [{ opacity: 1, y: 0 }];
    }
    return [
      {
        filter: 'blur(5px)',
        opacity: 0.5,
        y: direction === 'top' ? 5 : -5,
      },
      { filter: 'blur(0px)', opacity: 1, y: 0 },
    ];
  }, [direction, reduceBlur]);

  const stripFilter = (snap: BlurTextSnapshot): BlurTextSnapshot => {
    if (!reduceBlur || !('filter' in snap)) return snap;
    const next = { ...snap };
    delete next.filter;
    return next;
  };

  const fromSnapshot = stripFilter(animationFrom ?? defaultFrom);
  const toSnapshots = (animationTo ?? defaultTo).map(stripFilter);

  const stepCount = toSnapshots.length + 1;
  const totalDuration = stepDuration * (stepCount - 1);
  const times = Array.from({ length: stepCount }, (_, i) =>
    stepCount === 1 ? 0 : i / (stepCount - 1),
  );
  const animateKeyframes = buildKeyframes(fromSnapshot, toSnapshots);

  return (
    <p ref={ref} className={`blur-text ${className} flex flex-wrap`}>
      {elements.map((segment, index) => {
        const spanTransition: Transition = {
          duration: totalDuration,
          times,
          delay: (index * delay) / 1000,
          ease: easing,
        };

        return (
          <motion.span
            className="inline-block"
            key={index}
            initial={fromSnapshot}
            animate={inView ? animateKeyframes : fromSnapshot}
            transition={spanTransition}
            onAnimationComplete={
              index === elements.length - 1 ? onAnimationComplete : undefined
            }
          >
            {segment === ' ' ? '\u00A0' : segment}
            {animateBy === 'words' && index < elements.length - 1 && '\u00A0'}
          </motion.span>
        );
      })}
    </p>
  );
};

export default BlurText;
