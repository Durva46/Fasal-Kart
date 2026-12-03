import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  ArrowRight,
  Truck,
  Sprout,
} from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { Button } from './ui/Button';

const FREE_DELIVERY_THRESHOLD = 1500;
const DELIVERY_FEE = 60;

/**
 * Right-side slide-in Cart Drawer with animated item transitions,
 * quantity steppers, free-delivery progress, and live totals.
 */
export function CartDrawer() {
  const navigate = useNavigate();
  const {
    items,
    totalCount,
    subtotal,
    totalSavings,
    updateQty,
    removeItem,
    isDrawerOpen,
    closeDrawer,
  } = useCart();

  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const grandTotal = subtotal + deliveryFee;
  const progressPct = Math.min(
    100,
    Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100)
  );
  const amountForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  // Close on Escape and lock body scroll when open
  useEffect(() => {
    if (!isDrawerOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') closeDrawer();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isDrawerOpen, closeDrawer]);

  const handleCheckout = () => {
    closeDrawer();
    navigate('/checkout');
  };

  const handleBrowse = () => {
    closeDrawer();
    navigate('/marketplace');
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart drawer"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-soil-dark/45 backdrop-blur-sm"
          />

          {/* Slide-in Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 w-full max-w-md bg-cream shadow-soft-lg border-l border-soil/10 flex flex-col h-full"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-cream-soft border-b border-soil/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-deep text-white flex items-center justify-center shadow-sm">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-heading text-lg font-bold text-deep leading-tight">
                    Your Kisan Cart
                  </h2>
                  <p className="text-xs text-soil/70">
                    {totalCount} {totalCount === 1 ? 'item' : 'items'} selected
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close cart drawer"
                className="min-h-[44px] min-w-[44px] rounded-2xl bg-card border border-soil/10 text-soil hover:text-deep inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Delivery Progress Bar */}
            {items.length > 0 && (
              <div className="px-6 py-3 bg-deep-50/70 border-b border-soil/10">
                <div className="flex items-center gap-2 text-xs font-medium text-deep mb-1.5">
                  <Truck className="w-4 h-4 text-fresh-dark shrink-0" />
                  {amountForFree === 0 ? (
                    <span className="font-semibold">
                      Unlocked FREE village doorstep delivery!
                    </span>
                  ) : (
                    <span>
                      Add{' '}
                      <strong className="font-heading">
                        ₹{amountForFree.toLocaleString('en-IN')}
                      </strong>{' '}
                      more for FREE village delivery
                    </span>
                  )}
                </div>
                <div className="h-2 w-full rounded-full bg-white overflow-hidden border border-deep/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-deep to-fresh"
                  />
                </div>
              </div>
            )}

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                  <div className="w-20 h-20 rounded-3xl bg-fresh/15 text-deep flex items-center justify-center mb-4">
                    <Sprout className="w-10 h-10" />
                  </div>
                  <h3 className="font-heading text-xl font-bold text-deep">
                    Your Cart is Empty
                  </h3>
                  <p className="mt-2 text-sm text-soil/75 max-w-xs">
                    Explore certified seeds, organic fertilizers, and tools at
                    honest prices.
                  </p>
                  <div className="mt-6">
                    <Button variant="primary" onClick={handleBrowse}>
                      Browse Marketplace
                    </Button>
                  </div>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: 30, scale: 0.96 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 50, scale: 0.92 }}
                      transition={{ duration: 0.24 }}
                      className="bg-card rounded-2xl p-3.5 border border-soil/10 shadow-sm flex gap-3.5"
                    >
                      {/* Thumbnail */}
                      <div className="w-16 h-16 rounded-2xl overflow-hidden bg-cream-warm shrink-0 border border-soil/10 flex items-center justify-center">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Sprout className="w-6 h-6 text-deep" />
                        )}
                      </div>

                      {/* Info & Controls */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-heading text-sm font-bold text-deep leading-snug line-clamp-2">
                            {item.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="min-h-[40px] min-w-[40px] rounded-xl text-soil/60 hover:text-red-600 hover:bg-red-50 inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-xs text-soil/65 mt-0.5">
                          {item.unit}
                        </p>

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          {/* Stepper */}
                          <div className="inline-flex items-center rounded-xl bg-cream-soft border border-soil/15 p-0.5">
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, item.qty - 1)}
                              aria-label="Decrease quantity"
                              className="w-10 h-10 rounded-lg hover:bg-white text-deep inline-flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-8 text-center font-heading text-sm font-bold text-deep tabular-nums">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, item.qty + 1)}
                              aria-label="Increase quantity"
                              className="w-10 h-10 rounded-lg hover:bg-white text-deep inline-flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Line Total */}
                          <span className="font-heading text-base font-extrabold text-deep tabular-nums">
                            ₹{(item.price * item.qty).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer Totals & Checkout CTA */}
            {items.length > 0 && (
              <div className="p-5 bg-card border-t border-soil/10 space-y-3 shadow-soft">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-soil/80">
                    <span>Subtotal</span>
                    <span className="font-semibold text-deep tabular-nums">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {totalSavings > 0 && (
                    <div className="flex justify-between text-fresh-dark font-medium">
                      <span>Kisan Savings</span>
                      <span className="tabular-nums">
                        -₹{totalSavings.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-soil/80">
                    <span>Village Delivery</span>
                    <span className="font-semibold text-deep tabular-nums">
                      {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-soil/10 flex justify-between items-baseline">
                    <span className="font-heading text-base font-bold text-deep">
                      Live Total
                    </span>
                    <motion.span
                      key={grandTotal}
                      initial={{ scale: 0.94 }}
                      animate={{ scale: 1 }}
                      className="font-heading text-2xl font-extrabold text-deep tabular-nums"
                    >
                      ₹{grandTotal.toLocaleString('en-IN')}
                    </motion.span>
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                  onClick={handleCheckout}
                >
                  Proceed to Checkout
                </Button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export default CartDrawer;
