import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { Button } from '../ui/Button';

/**
 * Illustrated empty state shown when search or filters return 0 products.
 */
export function EmptyMarketplaceState({ onReset }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="bg-card rounded-3xl border border-soil/10 shadow-soft p-8 sm:p-12 text-center max-w-xl mx-auto my-6"
    >
      {/* Custom Organic SVG Empty Basket + Sprout Illustration */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        className="w-36 h-36 mx-auto mb-5"
      >
        <svg viewBox="0 0 160 160" fill="none" aria-hidden="true">
          <circle cx="80" cy="84" r="58" fill="#FFF8E7" />
          <circle cx="80" cy="84" r="46" fill="#F7EED7" />
          {/* Soil Mound */}
          <path
            d="M42 114C42 100 59 92 80 92C101 92 118 100 118 114H42Z"
            fill="#5D4037"
          />
          {/* Small Sprout */}
          <path
            d="M80 94V62"
            stroke="#1B5E20"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M80 74C66 74 58 65 58 53C70 53 80 61 80 74Z"
            fill="#4CAF50"
          />
          <path
            d="M80 68C94 68 102 59 102 47C90 47 80 55 80 68Z"
            fill="#F9A825"
          />
          {/* Magnifying Glass */}
          <circle
            cx="104"
            cy="52"
            r="17"
            fill="#FFFFFF"
            fillOpacity="0.85"
            stroke="#1B5E20"
            strokeWidth="3.5"
          />
          <line
            x1="116"
            y1="64"
            x2="128"
            y2="76"
            stroke="#1B5E20"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>

      <h3 className="font-heading text-xl sm:text-2xl font-bold text-deep">
        No Matching Products Found
      </h3>
      <p className="mt-2 text-sm sm:text-base text-soil/75 leading-relaxed">
        Try broadening your price slider, lowering the rating filter, or
        searching with another crop or tool name.
      </p>

      <div className="mt-6">
        <Button
          variant="primary"
          onClick={onReset}
          leftIcon={<RotateCcw className="w-4 h-4" />}
        >
          Clear All Filters
        </Button>
      </div>
    </motion.div>
  );
}

export default EmptyMarketplaceState;
