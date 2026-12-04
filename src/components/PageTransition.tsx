import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from '../lib/motion';
import { useLowDataMode } from '../hooks/useLowDataMode';

/**
 * Resets scroll position instantaneously on route transitions.
 */
export function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

/**
 * Subtle full-width Forest 900 curtain wipe between routes,
 * simplifying to a fast fade in Low Data Mode.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const shouldReduceMotion = useReducedMotion();
  const { isLowData } = useLowDataMode();

  if (shouldReduceMotion) {
    return <div className="w-full">{children}</div>;
  }

  if (isLowData) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        className="w-full"
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className="relative w-full">
      {/* Forest 900 Curtain Sweep (bottom -> top) */}
      <motion.div
        aria-hidden="true"
        initial={{ y: '0%' }}
        animate={{ y: '-100%' }}
        exit={{ y: ['100%', '0%'] }}
        transition={{
          duration: EDITORIAL_DURATION.base,
          ease: EDITORIAL_EASE,
        }}
        className="fixed inset-0 z-50 bg-forest-900 pointer-events-none will-change-transform"
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
        className="w-full"
      >
        {children}
      </motion.div>
    </div>
  );
}
