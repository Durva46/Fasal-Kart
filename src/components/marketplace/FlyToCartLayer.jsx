import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';

/**
 * Fixed overlay layer rendering 60fps fly-to-cart tokens from product cards to the navbar cart icon.
 */
export function FlyToCartLayer({ flights }) {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[70] overflow-hidden"
    >
      <AnimatePresence>
        {flights.map((flight) => (
          <motion.div
            key={flight.id}
            initial={{
              x: flight.startX - 18,
              y: flight.startY - 18,
              scale: 1,
              opacity: 1,
            }}
            animate={{
              x: [
                flight.startX - 18,
                (flight.startX + flight.endX) * 0.5 - 18,
                flight.endX - 18,
              ],
              y: [
                flight.startY - 18,
                Math.min(flight.startY, flight.endY) - 70,
                flight.endY - 18,
              ],
              scale: [1, 1.15, 0.35],
              opacity: [1, 1, 0.2],
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 left-0 w-9 h-9 rounded-full bg-forest-gradient text-white shadow-glow-green flex items-center justify-center border-2 border-harvest"
          >
            <ShoppingBag className="w-4 h-4" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default FlyToCartLayer;
