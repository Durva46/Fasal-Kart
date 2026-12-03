import { useEffect, useState, type RefObject } from 'react';
import { useScroll, useSpring, useReducedMotion } from 'framer-motion';

interface UseScrollProgressOptions {
  target?: RefObject<HTMLElement>;
}

/**
 * Tracks normalized scroll progress (0 -> 1) both as a MotionValue and numeric state.
 */
export function useScrollProgress({ target }: UseScrollProgressOptions = {}) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll(
    target ? { target, offset: ['start end', 'end start'] } : undefined
  );

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 36,
    restDelta: 0.001,
  });

  const [percent, setPercent] = useState(0);

  useEffect(() => {
    return scrollYProgress.on('change', (latest) => {
      setPercent(Math.round(latest * 100));
    });
  }, [scrollYProgress]);

  return {
    progress: shouldReduceMotion ? scrollYProgress : smoothProgress,
    rawProgress: scrollYProgress,
    percent,
  };
}
