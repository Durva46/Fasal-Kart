import { motion, useReducedMotion } from 'framer-motion';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from '../lib/motion';

interface BrandedLoaderProps {
  fullScreen?: boolean;
}

/**
 * Editorial branded loading sequence: Fraunces wordmark fading in
 * alongside a thin Forest 900 horizontal progress line.
 */
export function BrandedLoader({ fullScreen = true }: BrandedLoaderProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading FasalKart"
      className={[
        'flex flex-col items-center justify-center bg-ivory-50 text-forest-900 px-6',
        fullScreen ? 'fixed inset-0 z-[90]' : 'min-h-[60vh] w-full py-20',
      ].join(' ')}
    >
      <div className="flex flex-col items-center space-y-5">
        <motion.p
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: EDITORIAL_DURATION.base, ease: EDITORIAL_EASE }}
          className="font-display text-3xl sm:text-4xl tracking-tight text-forest-900"
        >
          FasalKart
        </motion.p>

        {/* Thin Hairline Progress Track */}
        <div
          aria-hidden="true"
          className="w-44 sm:w-56 h-[1.5px] bg-ink-900/15 overflow-hidden"
        >
          <motion.div
            initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.85,
              ease: EDITORIAL_EASE,
            }}
            className="h-full w-full origin-left bg-forest-900 will-change-transform"
          />
        </div>
      </div>
    </div>
  );
}
