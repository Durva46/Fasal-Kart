import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

/**
 * Animated growing-plant loading screen / Suspense route fallback.
 */
export function GrowingPlantLoader({ fullScreen = true }) {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading FasalKart"
      className={[
        'flex flex-col items-center justify-center bg-cream bg-grain px-6 text-center',
        fullScreen
          ? 'fixed inset-0 z-[80]'
          : 'min-h-[60vh] w-full py-16',
      ].join(' ')}
    >
      <div className="relative w-32 h-32 flex items-center justify-center">
        {/* Soft Sun Glow */}
        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : { scale: [0.92, 1.08, 0.92], opacity: [0.35, 0.6, 0.35] }
          }
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-2 rounded-full bg-harvest/25"
        />

        <svg
          viewBox="0 0 120 120"
          className="relative z-10 w-28 h-28"
          fill="none"
          aria-hidden="true"
        >
          {/* Soil Mound */}
          <path
            d="M26 98C26 86 41 79 60 79C79 79 94 86 94 98H26Z"
            fill="#5D4037"
          />
          <ellipse cx="60" cy="98" rx="36" ry="4" fill="#3E2723" opacity="0.3" />

          {/* Growing Stem */}
          <motion.path
            d="M60 84C60 70 60 54 60 32"
            stroke="#1B5E20"
            strokeWidth="5"
            strokeLinecap="round"
            initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
          />

          {/* Left Unfurling Leaf */}
          <motion.path
            d="M59 62C42 62 31 52 30 37C45 37 59 47 59 62Z"
            fill="#4CAF50"
            style={{ originX: '59px', originY: '62px' }}
            initial={
              shouldReduceMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }
            }
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: 'spring',
              stiffness: 240,
              damping: 16,
              delay: shouldReduceMotion ? 0 : 0.25,
            }}
          />

          {/* Right Unfurling Leaf */}
          <motion.path
            d="M61 52C78 52 89 42 90 27C75 27 61 37 61 52Z"
            fill="#1B5E20"
            style={{ originX: '61px', originY: '52px' }}
            initial={
              shouldReduceMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }
            }
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: 'spring',
              stiffness: 240,
              damping: 16,
              delay: shouldReduceMotion ? 0 : 0.4,
            }}
          />

          {/* Golden Sprout Bud */}
          <motion.circle
            cx="60"
            cy="26"
            r="7"
            fill="#F9A825"
            initial={
              shouldReduceMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }
            }
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: 'spring',
              stiffness: 280,
              damping: 16,
              delay: shouldReduceMotion ? 0 : 0.55,
            }}
          />
        </svg>
      </div>

      <motion.div
        initial={shouldReduceMotion ? {} : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.15 }}
        className="mt-2 space-y-1"
      >
        <p className="font-heading text-2xl font-extrabold tracking-tight text-deep">
          Fasal<span className="text-fresh">Kart</span>
        </p>
        <p className="text-sm font-medium text-soil/80">
          {t('loader.loading')}
        </p>
      </motion.div>
    </div>
  );
}

export default GrowingPlantLoader;
