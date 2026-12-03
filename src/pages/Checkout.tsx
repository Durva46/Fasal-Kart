import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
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
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'UPI',
    title: 'UPI (GPay, PhonePe, BHIM)',
    subtitle: 'Instant zero-fee settlement via VPA handle',
  },
  {
    id: 'Card',
    title: 'Card (RuPay, Visa, Mastercard)',
    subtitle: 'Debit, credit, and Kisan RuPay cards supported',
  },
  {
    id: 'Cash on Delivery',
    title: 'Cash on Delivery',
    subtitle: 'Pay upon sealed-batch inspection at delivery',
  },
];

const STEPS = [
  { num: '01', label: 'Delivery Address' },
  { num: '02', label: 'Payment Method' },
  { num: '03', label: 'Confirmation' },
];

/**
 * Editorial two-column mock Checkout page with progress bar, address form,
 * interface-only UPI/Card/COD selector, and running order summary.
 */
export function Checkout() {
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
      setErrorMsg(
        'Please complete your name, mobile, village, district, and PIN code.'
      );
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
            <Label>Empty Basket</Label>
            <Display size="lg">Your cart has no items.</Display>
            <Body>
              Return to the marketplace to select seeds, fertilizers, or tools
              before checkout.
            </Body>
            <Button variant="primary" to="/marketplace">
              Explore Marketplace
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
                <Label accent>Order Settlement</Label>
                <Display size="lg">Checkout</Display>
              </div>
              <Button variant="text" arrow="none" onClick={fillSample}>
                Fill sample farmer address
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
                        {step.label}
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
                <Heading size="md">01 · Delivery Address</Heading>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Input
                    label="Full Name"
                    placeholder="Ramesh Kulkarni"
                    value={address.fullName}
                    onChange={(e) =>
                      setAddress({ ...address, fullName: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="Mobile Number"
                    type="tel"
                    placeholder="10-digit mobile"
                    value={address.phone}
                    onChange={(e) =>
                      setAddress({ ...address, phone: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="Village / Post Office"
                    placeholder="Niphad"
                    value={address.village}
                    onChange={(e) =>
                      setAddress({ ...address, village: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="District"
                    placeholder="Nashik"
                    value={address.district}
                    onChange={(e) =>
                      setAddress({ ...address, district: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="State"
                    value={address.state}
                    onChange={(e) =>
                      setAddress({ ...address, state: e.target.value })
                    }
                  />
                  <Input
                    label="PIN Code"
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
                  <Heading size="md">02 · Payment Method</Heading>
                  <Label>Interface Only</Label>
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
                              {opt.title}
                            </p>
                            <p className="text-xs text-stone-500 mt-0.5">
                              {opt.subtitle}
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
                              label="UPI ID"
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
                              label="Card Number"
                              value={cardLast4}
                              onChange={(e) => setCardLast4(e.target.value)}
                            />
                            <Input
                              label="Expiry"
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                            />
                            <Input
                              label="CVV"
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
                <Label accent>Order Summary ({items.length})</Label>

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
                          Qty {item.qty} × ₹{item.price.toLocaleString('en-IN')}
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
                    label="Promo Code"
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
                    Apply
                  </Button>
                </div>
                {appliedPromo && (
                  <p className="text-xs text-forest-700">
                    KISAN10 applied — 10% cooperative discount.
                  </p>
                )}

                {/* Totals */}
                <div className="pt-4 border-t border-ink-900/12 space-y-2.5 text-sm">
                  <div className="flex justify-between text-stone-500">
                    <span>Subtotal</span>
                    <span className="text-ink-900 tabular-nums">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-forest-700">
                      <span>Discount</span>
                      <span className="tabular-nums">-₹{discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-stone-500">
                    <span>Village Delivery</span>
                    <span className="text-ink-900 tabular-nums">
                      {deliveryFee === 0 ? 'Complimentary' : `₹${deliveryFee}`}
                    </span>
                  </div>
                  <div className="pt-4 border-t border-ink-900/12 flex items-baseline justify-between">
                    <span className="font-sans text-sm font-medium text-ink-900">
                      Total Payable
                    </span>
                    <span className="font-display text-3xl text-ink-900 tabular-nums">
                      ₹{total.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <Button type="submit" variant="primary" size="lg" className="w-full">
                  Confirm Order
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
