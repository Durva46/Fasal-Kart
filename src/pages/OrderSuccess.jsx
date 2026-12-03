import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Truck,
  ShoppingBag,
  Home as HomeIcon,
  MapPin,
  CreditCard,
} from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { PageTransition, Card, Button, Badge } from '../components';

const CONFETTI_COLORS = [
  '#1B5E20',
  '#4CAF50',
  '#F9A825',
  '#FBC02D',
  '#66BB6A',
  '#5D4037',
];

/**
 * Radial 60fps confetti burst using Framer Motion.
 */
function ConfettiBurst() {
  const shouldReduceMotion = useReducedMotion();

  const pieces = useMemo(
    () =>
      Array.from({ length: 34 }).map((_, i) => {
        const angle = (i / 34) * Math.PI * 2 + (i % 3) * 0.15;
        const distance = 90 + (i % 5) * 42;
        return {
          id: i,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance - 24,
          rotate: (i % 2 === 0 ? 1 : -1) * (140 + i * 18),
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          size: 7 + (i % 4) * 3,
          delay: (i % 6) * 0.025,
        };
      }),
    []
  );

  if (shouldReduceMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-20 flex justify-center overflow-visible z-20"
    >
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
          animate={{
            x: p.x,
            y: p.y + 60,
            scale: [0, 1.15, 0.85],
            opacity: [1, 1, 0],
            rotate: p.rotate,
          }}
          transition={{
            duration: 1.5,
            delay: p.delay,
            ease: [0.16, 1, 0.3, 1],
          }}
          style={{
            width: p.size,
            height: p.size * 0.65,
            backgroundColor: p.color,
          }}
          className="absolute rounded-sm"
        />
      ))}
    </div>
  );
}

/**
 * Animated SVG Checkmark circle drawing itself cleanly on mount.
 */
function AnimatedCheckmark() {
  return (
    <motion.div
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="relative w-24 h-24 mx-auto mb-6 flex items-center justify-center rounded-full bg-fresh/15 border-4 border-fresh/30 shadow-glow-green"
    >
      <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none">
        <motion.circle
          cx="32"
          cy="32"
          r="26"
          stroke="#1B5E20"
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        />
        <motion.path
          d="M20 33L28.5 41.5L44.5 23.5"
          stroke="#1B5E20"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, delay: 0.35, ease: 'easeOut' }}
        />
      </svg>
    </motion.div>
  );
}

/**
 * Order Success page featuring confetti burst, drawn SVG checkmark, and order receipt.
 */
export function OrderSuccess() {
  const { lastOrder } = useCart();

  const order = lastOrder || {
    orderId: 'FK-784219',
    placedAt: new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    paymentMethod: 'UPI (GPay / PhonePe / BHIM)',
    address: {
      fullName: 'Ramesh Kulkarni',
      village: 'Niphad',
      district: 'Nashik',
      state: 'Maharashtra',
      pincode: '422303',
    },
    total: 1970,
    items: [],
  };

  return (
    <PageTransition>
      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <ConfettiBurst />

        <Card padding="lg" className="relative z-10 text-center shadow-soft-lg">
          <AnimatedCheckmark />

          <Badge variant="green" className="mb-3">
            Order Confirmed
          </Badge>

          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-deep">
            Dhanyawad! Your Order is Placed
          </h1>
          <p className="mt-2.5 text-base text-soil/80 max-w-lg mx-auto">
            Your farm inputs are being packed at our agri-hub and will reach
            your village within <strong>2–4 business days</strong>.
          </p>

          {/* Receipt Summary */}
          <div className="mt-8 bg-cream-soft rounded-3xl p-5 sm:p-6 border border-soil/10 text-left space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-soil/10">
              <div>
                <p className="text-xs text-soil/65 font-medium">Order ID</p>
                <p className="font-heading text-lg font-extrabold text-deep">
                  #{order.orderId}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-soil/65 font-medium">Order Date</p>
                <p className="font-heading text-sm font-bold text-soil">
                  {order.placedAt}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-fresh-dark mt-0.5 shrink-0" />
                <div>
                  <p className="font-heading font-bold text-deep">
                    Delivering To
                  </p>
                  <p className="text-soil/80">
                    {order.address.fullName}
                    <br />
                    {order.address.village}, {order.address.district},{' '}
                    {order.address.state} – {order.address.pincode}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CreditCard className="w-4 h-4 text-harvest-dark mt-0.5 shrink-0" />
                <div>
                  <p className="font-heading font-bold text-deep">
                    Payment & Total
                  </p>
                  <p className="text-soil/80">{order.paymentMethod}</p>
                  <p className="font-heading text-lg font-extrabold text-deep mt-0.5 tabular-nums">
                    ₹{order.total.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-soil/10 flex items-center gap-2 text-xs sm:text-sm font-medium text-deep">
              <Truck className="w-4 h-4 text-fresh-dark shrink-0" />
              <span>
                SMS & WhatsApp tracking updates sent to your registered mobile.
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link to="/marketplace" className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                leftIcon={<ShoppingBag className="w-5 h-5" />}
              >
                Continue Shopping
              </Button>
            </Link>
            <Link to="/" className="w-full sm:w-auto">
              <Button
                variant="outline"
                size="lg"
                fullWidth
                leftIcon={<HomeIcon className="w-5 h-5" />}
              >
                Back to Home
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </PageTransition>
  );
}

export default OrderSuccess;
