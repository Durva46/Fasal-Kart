import { useRef } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from '../lib/motion';

interface UseRevealOptions {
  once?: boolean;
  amount?: 'some' | 'all' | number;
  delay?: number;
  yOffset?: number;
}

/**
 * Provides editorial reveal state and Framer Motion props with prefers-reduced-motion support.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>({
  once = true,
  amount = 0.2,
  delay = 0,
  yOffset = 20,
}: UseRevealOptions = {}) {
  const ref = useRef<T | null>(null);
  const isInView = useInView(ref, { once, amount });
  const shouldReduceMotion = useReducedMotion();

  const initial = shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: yOffset };
  const animate = isInView || shouldReduceMotion ? { opacity: 1, y: 0 } : initial;

  const motionProps = {
    initial,
    animate,
    transition: {
      duration: shouldReduceMotion ? 0 : EDITORIAL_DURATION.base,
      delay: shouldReduceMotion ? 0 : delay,
      ease: EDITORIAL_EASE,
    },
  };

  return {
    ref,
    isRevealed: isInView || Boolean(shouldReduceMotion),
    motionProps,
  };
}
