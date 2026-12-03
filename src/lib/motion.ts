import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Variants } from 'framer-motion';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

/**
 * Editorial cubic-bezier easing: fast initial intent, long quiet settle.
 */
export const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

export const EDITORIAL_DURATION = {
  fast: 0.5,
  base: 0.7,
  slow: 0.9,
} as const;

/**
 * Masked line-by-line headline slide-up reveal (no bounce).
 */
export const maskedLineVariants: Variants = {
  hidden: {
    y: '110%',
    opacity: 0,
  },
  visible: (delay = 0) => ({
    y: '0%',
    opacity: 1,
    transition: {
      duration: EDITORIAL_DURATION.base,
      delay,
      ease: EDITORIAL_EASE,
    },
  }),
};

/**
 * Editorial image clip-path wipe + subtle scale settle (1.1 -> 1.0).
 */
export const imageClipRevealVariants: Variants = {
  hidden: {
    clipPath: 'inset(100% 0% 0% 0%)',
    scale: 1.1,
  },
  visible: (delay = 0) => ({
    clipPath: 'inset(0% 0% 0% 0%)',
    scale: 1,
    transition: {
      duration: EDITORIAL_DURATION.slow,
      delay,
      ease: EDITORIAL_EASE,
    },
  }),
};

/**
 * Quiet fade-and-rise reveal for editorial copy blocks.
 */
export const fadeUpEditorialVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: EDITORIAL_DURATION.base,
      delay,
      ease: EDITORIAL_EASE,
    },
  }),
};
