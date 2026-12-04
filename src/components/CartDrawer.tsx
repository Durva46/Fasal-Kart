import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart, useLowDataMode } from '../hooks';
import { getOptimizedImageProps } from '../lib/imageOptimizer';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from '../lib/motion';
import { Drawer } from './ui/Drawer';
import { Button } from './ui/Button';
import { Body, Label } from './ui/Typography';

/**
 * Right-side slide-over Cart Drawer with smooth item transitions and running subtotal.
 */
export function CartDrawer() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { isLowData } = useLowDataMode();
  const {
    items,
    totalCount,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQty,
    removeItem,
  } = useCart();

  const handleCheckout = () => {
    closeDrawer();
    navigate('/checkout');
  };

  return (
    <Drawer
      isOpen={isDrawerOpen}
      onClose={closeDrawer}
      eyebrow={t('cart.eyebrow')}
      title={`${t('cart.title')} (${totalCount})`}
      footer={
        items.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <Label>{t('cart.subtotal')}</Label>
              <motion.span
                key={subtotal}
                initial={shouldReduceMotion ? undefined : { opacity: 0.6 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                className="font-display text-2xl text-ink-900 tabular-nums"
              >
                ₹{subtotal.toLocaleString('en-IN')}
              </motion.span>
            </div>
            <Button variant="primary" className="w-full" onClick={handleCheckout}>
              {t('cart.checkout')}
            </Button>
          </div>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="py-12 space-y-5">
          <Body>
            {t('cart.emptyMessage')}
          </Body>
          <Button variant="secondary" to="/marketplace" onClick={closeDrawer}>
            {t('cart.browseMarketplace')}
          </Button>
        </div>
      ) : (
        <div className="divide-y divide-ink-900/12">
          <AnimatePresence initial={false}>
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout={!shouldReduceMotion}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
                transition={{
                  duration: EDITORIAL_DURATION.fast,
                  ease: EDITORIAL_EASE,
                }}
                className="py-5 first:pt-0 space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    {item.image && (
                      <div className="w-14 h-14 rounded-[8px] overflow-hidden border border-ink-900/10 bg-sage-300/20 shrink-0">
                        <img
                          {...getOptimizedImageProps(item.image, {
                            isLowData,
                            widthNormal: 200,
                            widthLow: 140,
                            sizes: '56px',
                          })}
                          alt={item.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-display text-lg text-ink-900 leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5">{item.unit}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="p-2 text-stone-500 hover:text-ink-900 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center rounded-pill border border-ink-900/15">
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, item.qty - 1)}
                      aria-label="Decrease quantity"
                      className="w-9 h-9 inline-flex items-center justify-center text-ink-900 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                    <span className="w-8 text-center text-xs font-medium tabular-nums">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, item.qty + 1)}
                      aria-label="Increase quantity"
                      className="w-9 h-9 inline-flex items-center justify-center text-ink-900 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>

                  <span className="font-sans text-sm font-medium text-ink-900 tabular-nums">
                    ₹{(item.price * item.qty).toLocaleString('en-IN')}
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </Drawer>
  );
}
