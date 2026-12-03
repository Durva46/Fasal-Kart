import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { useCart } from '../hooks';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from '../lib/motion';
import { PageTransition, Display, Body, Label, Button } from '../components';

/**
 * Quiet editorial drawn-line checkmark SVG (no confetti, no bounce).
 */
function DrawnCheckmark() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="w-16 h-16 flex items-center justify-center">
      <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none" aria-hidden="true">
        <motion.circle
          cx="32"
          cy="32"
          r="29"
          stroke="#0E2418"
          strokeWidth="1.75"
          initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: EDITORIAL_DURATION.base, ease: EDITORIAL_EASE }}
        />
        <motion.path
          d="M20 33L28 41L44 24"
          stroke="#0E2418"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: EDITORIAL_DURATION.fast,
            delay: shouldReduceMotion ? 0 : 0.35,
            ease: EDITORIAL_EASE,
          }}
        />
      </svg>
    </div>
  );
}

/**
 * Order Confirmation page with drawn-line checkmark animation and order ledger summary.
 */
export function OrderConfirmation() {
  const { t } = useTranslation();
  const { lastOrder } = useCart();

  const order = lastOrder || {
    orderId: 'FK-492810',
    placedAt: new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    paymentMethod: 'UPI',
    address: {
      fullName: 'Ramesh Kulkarni',
      phone: '9823012345',
      village: 'Niphad',
      district: 'Nashik',
      state: 'Maharashtra',
      pincode: '422303',
    },
    items: [],
    subtotal: 1970,
    discount: 0,
    deliveryFee: 0,
    total: 1970,
  };

  return (
    <PageTransition>
      <div className="pt-28 lg:pt-40 pb-section-sm lg:pb-section-lg bg-ivory-50">
        <div className="editorial-container max-w-3xl space-y-10">
          <div className="space-y-6 pb-8 border-b border-ink-900/12">
            <DrawnCheckmark />
            <Label accent>
              {t('order.confirmedLabel')} · #{order.orderId}
            </Label>
            <Display size="lg">{t('order.headline')}</Display>
            <Body>{t('order.body', { phone: order.address.phone })}</Body>
          </div>

          {/* Order Details Ledger */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pb-8 border-b border-ink-900/12 text-sm">
            <div className="space-y-2">
              <Label>{t('order.destination')}</Label>
              <p className="font-display text-lg text-ink-900">
                {order.address.fullName}
              </p>
              <p className="text-stone-500 leading-[1.6]">
                {order.address.village}, {order.address.district}
                <br />
                {order.address.state} — {order.address.pincode}
              </p>
            </div>

            <div className="space-y-2">
              <Label>{t('order.settlement')}</Label>
              <p className="font-display text-lg text-ink-900 tabular-nums">
                ₹{order.total.toLocaleString('en-IN')}
              </p>
              <p className="text-stone-500">
                {t('order.methodLabel')}: {order.paymentMethod}
                <br />
                {t('order.dateLabel')}: {order.placedAt}
              </p>
            </div>
          </div>

          {order.items.length > 0 && (
            <div className="space-y-4 pb-8 border-b border-ink-900/12">
              <Label>{t('order.lineItems')}</Label>
              <div className="divide-y divide-ink-900/10">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex items-center justify-between text-sm"
                  >
                    <span className="text-ink-900">
                      {item.name} × {item.qty}
                    </span>
                    <span className="font-medium text-ink-900 tabular-nums">
                      ₹{(item.price * item.qty).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4">
            <Button variant="primary" size="lg" to="/marketplace">
              {t('order.continueShopping')}
            </Button>
            <Button variant="text" to="/">
              {t('common.returnHome')}
            </Button>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default OrderConfirmation;
