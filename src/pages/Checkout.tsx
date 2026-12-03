import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCart } from '../hooks';
import { cn } from '../lib/cn';
import {
  PageTransition,
  Display,
  Heading,
  Body,
  Label,
  Input,
  Button,
} from '../components';

type PaymentMethod = 'UPI' | 'Card' | 'Cash on Delivery';

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  titleKey: string;
  subtitleKey: string;
}[] = [
  {
    id: 'UPI',
    titleKey: 'checkout.upiTitle',
    subtitleKey: 'checkout.upiSubtitle',
  },
  {
    id: 'Card',
    titleKey: 'checkout.cardTitle',
    subtitleKey: 'checkout.cardSubtitle',
  },
  {
    id: 'Cash on Delivery',
    titleKey: 'checkout.codTitle',
    subtitleKey: 'checkout.codSubtitle',
  },
];

const STEPS = [
  { num: '01', labelKey: 'checkout.stepAddress' },
  { num: '02', labelKey: 'checkout.stepPayment' },
  { num: '03', labelKey: 'checkout.stepConfirm' },
];

/**
 * Editorial two-column mock Checkout page with progress bar, address form,
 * interface-only UPI/Card/COD selector, and running order summary.
 */
export function Checkout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { items, subtotal, clearCart, saveOrder } = useCart();

  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    village: '',
    district: '',
    state: 'Maharashtra',
    pincode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [upiHandle, setUpiHandle] = useState('kisan@okaxis');
  const [cardLast4, setCardLast4] = useState('4532 •••• •••• 8841');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [cardCvv, setCardCvv] = useState('***');

  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const deliveryFee = subtotal === 0 || subtotal >= 1500 ? 0 : 60;
  const discount = appliedPromo ? Math.round(subtotal * 0.1) : 0;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  const addressReady = Boolean(
    address.fullName.trim() &&
      address.phone.trim() &&
      address.village.trim() &&
      address.district.trim() &&
      address.pincode.trim()
  );

  const fillSample = () => {
    setAddress({
      fullName: 'Ramesh Kulkarni',
      phone: '9823012345',
      village: 'Niphad',
      district: 'Nashik',
      state: 'Maharashtra',
      pincode: '422303',
    });
    setErrorMsg('');
  };

  const applyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'KISAN10') {
      setAppliedPromo(true);
    } else {
      setAppliedPromo(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!addressReady) {
      setErrorMsg(t('checkout.missingAddressError'));
      return;
    }

    const orderId = `FK-${Math.floor(100000 + Math.random() * 900000)}`;
    saveOrder({
      orderId,
      placedAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      paymentMethod,
      address,
      items,
      subtotal,
      discount,
      deliveryFee,
      total,
    });
    clearCart();
    navigate('/order-confirmation');
  };

  if (items.length === 0) {
    return (
      <PageTransition>
        <div className="pt-32 lg:pt-44 pb-section-lg bg-ivory-50">
          <div className="editorial-container max-w-xl space-y-6 border-t border-ink-900/12 pt-10">
            <Label>{t('checkout.emptyLabel')}</Label>
            <Display size="lg">{t('checkout.emptyTitle')}</Display>
            <Body>{t('checkout.emptyBody')}</Body>
            <Button variant="primary" to="/marketplace">
              {t('common.exploreMarketplace')}
            </Button>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="pt-28 lg:pt-36 pb-section-sm lg:pb-section-lg bg-ivory-50">
        <div className="editorial-container space-y-12">
          {/* Header & Progress Indicator */}
          <div className="space-y-8 pb-8 border-b border-ink-900/12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-3">
                <Label accent>{t('checkout.eyebrow')}</Label>
                <Display size="lg">{t('checkout.title')}</Display>
              </div>
              <Button variant="text" arrow="none" onClick={fillSample}>
                {t('checkout.fillSample')}
              </Button>
            </div>

            {/* 3-Step Hairline Progress Bar */}
            <div className="grid grid-cols-3 gap-4 pt-2">
              {STEPS.map((step, idx) => {
                const active =
                  idx === 0 || (idx === 1 && addressReady);
                return (
                  <div key={step.num} className="space-y-2">
                    <div
                      className={cn(
                        'h-[2px] w-full transition-colors duration-500 ease-editorial',
                        active ? 'bg-forest-900' : 'bg-ink-900/15'
                      )}
                    />
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={cn(
                          'tabular-nums font-medium',
                          active ? 'text-forest-900' : 'text-stone-500'
                        )}
                      >
                        {step.num}
                      </span>
                      <span
                        className={cn(
                          'hidden sm:inline',
                          active ? 'text-ink-900' : 'text-stone-500'
                        )}
                      >
                        {t(step.labelKey)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Two-Column Checkout Form */}
          <form
            onSubmit={handleSubmit}
            className="editorial-grid gap-y-12 items-start"
          >
            {/* Left Column: Address + Payment */}
            <div className="col-span-12 lg:col-span-7 space-y-12">
              {/* Address Form */}
              <section className="space-y-6">
                <Heading size="md">{t('checkout.addressHeading')}</Heading>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Input
                    label={t('checkout.fullName')}
                    placeholder="Ramesh Kulkarni"
                    value={address.fullName}
                    onChange={(e) =>
                      setAddress({ ...address, fullName: e.target.value })
                    }
                    required
                  />
                  <Input
                    label={t('checkout.phone')}
                    type="tel"
                    placeholder={t('checkout.phonePlaceholder')}
                    value={address.phone}
                    onChange={(e) =>
                      setAddress({ ...address, phone: e.target.value })
                    }
                    required
                  />
                  <Input
                    label={t('checkout.village')}
                    placeholder="Niphad"
                    value={address.village}
                    onChange={(e) =>
                      setAddress({ ...address, village: e.target.value })
                    }
                    required
                  />
                  <Input
                    label={t('checkout.district')}
                    placeholder="Nashik"
                    value={address.district}
                    onChange={(e) =>
                      setAddress({ ...address, district: e.target.value })
                    }
                    required
                  />
                  <Input
                    label={t('checkout.state')}
                    value={address.state}
                    onChange={(e) =>
                      setAddress({ ...address, state: e.target.value })
                    }
                  />
                  <Input
                    label={t('checkout.pincode')}
                    maxLength={6}
                    placeholder="422303"
                    value={address.pincode}
                    onChange={(e) =>
                      setAddress({ ...address, pincode: e.target.value })
                    }
                    required
                  />
                </div>
              </section>

              {/* Payment Options (UI only) */}
              <section className="pt-10 border-t border-ink-900/12 space-y-6">
                <div className="flex items-center justify-between gap-2">
                  <Heading size="md">{t('checkout.paymentHeading')}</Heading>
                  <Label>{t('checkout.interfaceOnly')}</Label>
                </div>

                <div className="space-y-3">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const active = paymentMethod === opt.id;
                    return (
                      <div
                        key={opt.id}
                        onClick={() => setPaymentMethod(opt.id)}
                        className={cn(
                          'rounded-card border p-5 transition-colors duration-300 cursor-pointer',
                          active
                            ? 'border-forest-900 bg-sage-300/15'
                            : 'border-ink-900/15 hover:border-ink-900/35'
                        )}
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="font-sans text-sm font-medium text-ink-900">
                              {t(opt.titleKey)}
                            </p>
                            <p className="text-xs text-stone-500 mt-0.5">
                              {t(opt.subtitleKey)}
                            </p>
                          </div>
                          <span
                            aria-hidden="true"
                            className={cn(
                              'w-4 h-4 rounded-full border flex items-center justify-center shrink-0',
                              active
                                ? 'border-forest-900'
                                : 'border-ink-900/30'
                            )}
                          >
                            {active && (
                              <span className="w-2 h-2 rounded-full bg-forest-900" />
                            )}
                          </span>
                        </div>

                        {active && opt.id === 'UPI' && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="mt-4 pt-4 border-t border-ink-900/10"
                          >
                            <Input
                              label={t('checkout.upiId')}
                              value={upiHandle}
                              onChange={(e) => setUpiHandle(e.target.value)}
                            />
                          </div>
                        )}

                        {active && opt.id === 'Card' && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="mt-4 pt-4 border-t border-ink-900/10 grid grid-cols-1 sm:grid-cols-2 gap-4"
                          >
                            <Input
                              containerClassName="sm:col-span-2"
                              label={t('checkout.cardNumber')}
                              value={cardLast4}
                              onChange={(e) => setCardLast4(e.target.value)}
                            />
                            <Input
                              label={t('checkout.expiry')}
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                            />
                            <Input
                              label={t('checkout.cvv')}
                              type="password"
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              {errorMsg && (
                <p role="alert" className="text-sm text-red-700">
                  {errorMsg}
                </p>
              )}
            </div>

            {/* Right Column: Sticky Order Summary */}
            <aside className="col-span-12 lg:col-span-5 lg:sticky lg:top-28">
              <div className="rounded-card border border-ink-900/12 p-6 sm:p-8 space-y-6">
                <Label accent>
                  {t('checkout.summaryTitle')} ({items.length})
                </Label>

                <div className="divide-y divide-ink-900/12 max-h-72 overflow-y-auto">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="py-3.5 first:pt-0 flex items-center justify-between gap-4 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-base text-ink-900 truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-stone-500">
                          {t('checkout.qtyLabel')} {item.qty} × ₹
                          {item.price.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <span className="font-sans font-medium text-ink-900 tabular-nums shrink-0">
                        ₹{(item.price * item.qty).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Promo Input */}
                <div className="pt-4 border-t border-ink-900/12 flex items-end gap-3">
                  <Input
                    label={t('checkout.promoCode')}
                    placeholder="KISAN10"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    arrow="none"
                    onClick={applyPromo}
                  >
                    {t('checkout.apply')}
                  </Button>
                </div>
                {appliedPromo && (
                  <p className="text-xs text-forest-700">
                    {t('checkout.promoApplied')}
                  </p>
                )}

                {/* Totals */}
                <div className="pt-4 border-t border-ink-900/12 space-y-2.5 text-sm">
                  <div className="flex justify-between text-stone-500">
                    <span>{t('checkout.subtotal')}</span>
                    <span className="text-ink-900 tabular-nums">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-forest-700">
                      <span>{t('checkout.discount')}</span>
                      <span className="tabular-nums">-₹{discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-stone-500">
                    <span>{t('checkout.delivery')}</span>
                    <span className="text-ink-900 tabular-nums">
                      {deliveryFee === 0
                        ? t('checkout.complimentary')
                        : `₹${deliveryFee}`}
                    </span>
                  </div>
                  <div className="pt-4 border-t border-ink-900/12 flex items-baseline justify-between">
                    <span className="font-sans text-sm font-medium text-ink-900">
                      {t('checkout.totalPayable')}
                    </span>
                    <span className="font-display text-3xl text-ink-900 tabular-nums">
                      ₹{total.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <Button type="submit" variant="primary" size="lg" className="w-full">
                  {t('checkout.confirmOrder')}
                </Button>
              </div>
            </aside>
          </form>
        </div>
      </div>
    </PageTransition>
  );
}

export default Checkout;
