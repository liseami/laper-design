/**
 * [INPUT]: React hooks and framer-motion (motion, AnimatePresence)
 * [OUTPUT]: TextMorph per-character diff morph transition with optional RGB chromatic glitch, TextMorphProps
 * [POS]: packages/laper-design/src/signature/TextMorph/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export interface TextMorphProps {
  /** Target string to morph toward */
  text?: string;
  /** Per-character step duration in milliseconds (default: 30) */
  duration?: number;
  className?: string;
  /** Enable diff morph animation (default: true) */
  animate?: boolean;
  /** Enable subtle RGB split / noise glitch on morphing characters (default: true) */
  enableGlitch?: boolean;
  /** Fired once morphing settles on the target string */
  onComplete?: () => void;
}

export const TextMorph = ({
  text = '',
  duration = 30,
  className = '',
  animate = true,
  enableGlitch = true,
  onComplete,
}: TextMorphProps) => {
  const [displayText, setDisplayText] = useState(text);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animatingIndices, setAnimatingIndices] = useState<Set<number>>(new Set());
  const displayTextRef = useRef(displayText);
  displayTextRef.current = displayText;

  const diffRange = useMemo(() => {
    if (!animate || displayTextRef.current === text) {
      return null;
    }

    const oldChars = Array.from(displayTextRef.current);
    const newChars = Array.from(text);

    let startIndex = 0;
    while (
      startIndex < oldChars.length &&
      startIndex < newChars.length &&
      oldChars[startIndex] === newChars[startIndex]
    ) {
      startIndex++;
    }

    if (startIndex === oldChars.length && startIndex === newChars.length) {
      return null;
    }

    let endIndexOld = oldChars.length - 1;
    let endIndexNew = newChars.length - 1;
    while (
      endIndexOld >= startIndex &&
      endIndexNew >= startIndex &&
      oldChars[endIndexOld] === newChars[endIndexNew]
    ) {
      endIndexOld--;
      endIndexNew--;
    }

    return {
      start: startIndex,
      endOld: endIndexOld + 1,
      endNew: endIndexNew + 1,
    };
  }, [text, animate]);

  useEffect(() => {
    if (!animate || !diffRange) {
      setDisplayText(text);
      setAnimatingIndices(new Set<number>());
      return;
    }

    setIsAnimating(true);

    const oldChars = Array.from(displayTextRef.current);
    const newChars = Array.from(text);
    const { start, endNew } = diffRange;

    const allAnimatingIndices = new Set<number>();
    for (let i = start; i < endNew; i++) {
      allAnimatingIndices.add(i);
    }
    setAnimatingIndices(allAnimatingIndices);

    const charsToAnimate = endNew - start;
    let currentIndex = 0;

    const interval = setInterval(() => {
      if (currentIndex < charsToAnimate) {
        const updatedChars = [
          ...newChars.slice(0, start + currentIndex + 1),
          ...oldChars.slice(start + currentIndex + 1),
        ];
        setDisplayText(updatedChars.join(''));
        currentIndex++;
      } else {
        clearInterval(interval);
        setDisplayText(text);
        setIsAnimating(false);
        setAnimatingIndices(new Set<number>());
        onComplete?.();
      }
    }, duration);

    return () => {
      clearInterval(interval);
      setAnimatingIndices(new Set<number>());
    };
  }, [text, duration, animate, diffRange, onComplete]);

  const characters = useMemo(
    () =>
      Array.from(displayText).map((char, index) => ({
        char,
        key: `${char}-${index}`,
        index,
      })),
    [displayText],
  );

  return (
    <span className={`inline-block ${className}`.trim()}>
      <AnimatePresence mode="popLayout">
        {characters.map(({ char, key, index }) => {
          const isCharAnimating = animatingIndices.has(index);

          const glitchParams =
            enableGlitch && animate && isCharAnimating
              ? {
                  redOffset: (Math.random() - 0.5) * 8,
                  blueOffset: (Math.random() - 0.5) * 8,
                  yOffset: (Math.random() - 0.5) * 6,
                  xOffset: (Math.random() - 0.5) * 4,
                  noiseIntensity: 0.5 + Math.random() * 0.3,
                  rotation: (Math.random() - 0.5) * 10,
                }
              : null;

          return (
            <motion.span
              key={key}
              initial={
                animate && isAnimating
                  ? {
                      opacity: 0,
                      filter: enableGlitch
                        ? `blur(8px) contrast(${1.5 + Math.random() * 0.8})`
                        : 'blur(4px)',
                      scale: 0.8,
                      x: glitchParams?.xOffset || 0,
                      y: glitchParams?.yOffset || 0,
                      rotate: glitchParams?.rotation || 0,
                    }
                  : false
              }
              animate={{
                opacity: 1,
                filter: 'blur(0px) contrast(1)',
                scale: 1,
                x: 0,
                y: 0,
                rotate: 0,
              }}
              exit={{
                opacity: 0,
                filter: enableGlitch
                  ? `blur(8px) contrast(${1.3 + Math.random() * 0.5})`
                  : 'blur(4px)',
                scale: 0.8,
                x: glitchParams?.xOffset || 0,
                y: glitchParams?.yOffset || 0,
                rotate: glitchParams?.rotation || 0,
              }}
              transition={{
                duration: 0.2,
                ease: [0.23, 1, 0.32, 1],
                // Critically damped glitch settle springs (zeta >= 1.02)
                x: { type: 'spring', stiffness: 600, damping: 50 },
                y: { type: 'spring', stiffness: 600, damping: 50 },
                rotate: { type: 'spring', stiffness: 700, damping: 54 },
              }}
              className="inline-block relative"
              style={{
                whiteSpace: char === ' ' ? 'pre' : 'normal',
              }}
            >
              <span className="relative z-10">{char}</span>

              {enableGlitch && glitchParams && (
                <>
                  <motion.span
                    className="absolute top-0 left-0 z-0 text-red-600/70"
                    initial={{
                      x: glitchParams.redOffset,
                      y: glitchParams.yOffset * 0.3,
                      opacity: 0.8,
                      scale: 1.05,
                    }}
                    animate={{ x: 0, y: 0, opacity: 0, scale: 1 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    style={{ mixBlendMode: 'screen' }}
                  >
                    {char}
                  </motion.span>

                  <motion.span
                    className="absolute top-0 left-0 z-0 text-cyan-400/70"
                    initial={{
                      x: glitchParams.blueOffset,
                      y: -glitchParams.yOffset * 0.3,
                      opacity: 0.8,
                      scale: 1.05,
                    }}
                    animate={{ x: 0, y: 0, opacity: 0, scale: 1 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    style={{ mixBlendMode: 'screen' }}
                  >
                    {char}
                  </motion.span>

                  <motion.span
                    className="absolute top-0 left-0 z-0 text-green-500/50"
                    initial={{
                      x: -glitchParams.redOffset * 0.5,
                      y: glitchParams.yOffset * 0.5,
                      opacity: 0.6,
                      scale: 1.02,
                    }}
                    animate={{ x: 0, y: 0, opacity: 0, scale: 1 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    style={{ mixBlendMode: 'screen' }}
                  >
                    {char}
                  </motion.span>

                  <motion.span
                    className="absolute inset-0 z-5 pointer-events-none"
                    initial={{
                      opacity: glitchParams.noiseIntensity,
                      filter: `contrast(${3 + Math.random() * 2}) saturate(${0.5 + Math.random()})`,
                    }}
                    animate={{ opacity: 0, filter: 'contrast(1) saturate(1)' }}
                    transition={{ duration: 0.15 }}
                    style={{
                      backgroundImage: `
                        repeating-linear-gradient(
                          ${Math.random() * 360}deg,
                          transparent,
                          transparent ${Math.random() * 2 + 1}px,
                          rgba(0,0,0,${Math.random() * 0.3 + 0.2}) ${Math.random() * 2 + 1}px,
                          rgba(0,0,0,${Math.random() * 0.3 + 0.2}) ${Math.random() * 2 + 2}px
                        )
                      `,
                      mixBlendMode: 'overlay',
                    }}
                  />

                  <motion.span
                    className="absolute inset-0 z-5 pointer-events-none"
                    initial={{ opacity: 0.4, backgroundPosition: '0 0' }}
                    animate={{ opacity: 0, backgroundPosition: '0 100%' }}
                    transition={{ duration: 0.2 }}
                    style={{
                      backgroundImage: `
                        repeating-linear-gradient(
                          0deg,
                          transparent,
                          transparent 2px,
                          color-mix(in srgb, var(--foreground) ${Math.round(Math.random() * 30)}%, transparent) 2px,
                          color-mix(in srgb, var(--foreground) ${Math.round(Math.random() * 30)}%, transparent) 3px
                        )
                      `,
                      mixBlendMode: 'overlay',
                      backgroundSize: '100% 200%',
                    }}
                  />
                </>
              )}
            </motion.span>
          );
        })}
      </AnimatePresence>
    </span>
  );
};

export default TextMorph;
