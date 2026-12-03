import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * Fixed top scroll-progress indicator in FasalKart brand greens.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-1 z-[60] origin-left bg-gradient-to-r from-deep via-fresh to-harvest shadow-sm"
    />
  );
}

export default ScrollProgressBar;
