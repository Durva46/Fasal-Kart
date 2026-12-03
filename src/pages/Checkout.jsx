import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin,
  Smartphone,
  Banknote,
  CreditCard,
  ShieldCheck,
  Tag,
  CheckCircle2,
  ArrowRight,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useCart } from '../hooks/useCart';
import {
  PageTransition,
  SectionHeading,
  Card,
  Input,
  Button,
  Badge,
} from '../components';

const PAYMENT_METHODS = [
  {
    id: 'upi',
    title: 'UPI (GPay / PhonePe / BHIM)',
    subtitle: 'Instant zero-fee digital payment',
    icon: Smartphone,
  },
  {
    id: 'cod',
    title: 'Cash on Delivery (COD)',
    subtitle: 'Pay cash when order arrives at your village',
    icon: Banknote,
  },
  {
    id: 'card',
    title: 'Debit / Credit / Kisan RuPay Card',
    subtitle: 'Visa, Mastercard & RuPay supported',
    icon: CreditCard,
  },
];

/**
 * Mock Checkout page with farmer delivery address form, UI payment selector, and order summary.
 */
export function Checkout() {
  const navigate = useNavigate();
  const { items, subtotal, clearCart, saveOrder } = useCart();

  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    village: '',
    taluka: '',
    district: '',
    state: 'Maharashtra',
    pincode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [upiId, setUpiId] = useState('kisan@okaxis');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8841');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [cardCvv, setCardCvv] = useState('***');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const deliveryFee = subtotal === 0 || subtotal >= 1500 ? 0 : 60;
  const discount =
    appliedCoupon === 'KISAN10'
      ? Math.round(subtotal * 0.1)
      : appliedCoupon === 'FARM50'
      ? Math.min(50, subtotal)
      : 0;
  const finalTotal = Math.max(0, subtotal - discount + deliveryFee);

  const fillSampleAddress = () => {
    setAddress({
      fullName: 'Ramesh Kulkarni',
      phone: '9823012345',
      village: 'Niphad',
      taluka: 'Niphad',
      district: 'Nashik',
      state: 'Maharashtra',
      pincode: '422303',
    });
    setFormError('');
  };

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (code === 'KISAN10' || code === 'FARM50') {
      setAppliedCoupon(code);
      setCouponError('');
    } else {
      setAppliedCoupon(null);
      setCouponError('Try KISAN10 (10% off) or FARM50 (₹50 off)');
    }
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (
      !address.fullName.trim() ||
      !address.phone.trim() ||
      !address.village.trim() ||
      !address.district.trim() ||
      !address.pincode.trim()
    ) {
      setFormError('Please fill in your name, mobile, village, district, and PIN code.');
      return;
    }

    setFormError('');
    setSubmitting(true);

    setTimeout(() => {
      const orderId = `FK-${Math.floor(100000 + Math.random() * 900000)}`;
      saveOrder({
        orderId,
        placedAt: new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        address,
        paymentMethod:
          PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.title || 'UPI',
        items,
        subtotal,
        discount,
        deliveryFee,
        total: finalTotal,
      });
      clearCart();
      navigate('/order-success');
    }, 650);
  };

  if (items.length === 0) {
    return (
      <PageTransition>
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
          <Card padding="lg">
            <div className="w-16 h-16 rounded-3xl bg-fresh/15 text-deep flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h1 className="font-heading text-2xl font-bold text-deep">
              Your Cart is Empty
            </h1>
            <p className="mt-2 text-soil/75">
              Add seeds, fertilizers, or farm equipment before proceeding to
              checkout.
            </p>
            <div className="mt-6">
              <Link to="/marketplace">
                <Button variant="primary">Explore Marketplace</Button>
              </Link>
            </div>
          </Card>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <SectionHeading
            eyebrow="Fast & Safe Checkout"
            title="Delivery & Payment Details"
            subtitle="Complete your order in two simple steps. Prototype only—no real payment is charged."
            as="h1"
            animate={false}
          />
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Sparkles className="w-4 h-4 text-harvest-dark" />}
            onClick={fillSampleAddress}
          >
            Fill Sample Address
          </Button>
        </div>

        <form
          onSubmit={handlePlaceOrder}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left: Address & Payment Options */}
          <div className="lg:col-span-7 space-y-8">
            {/* Address Form */}
            <Card padding="lg">
              <div className="flex items-center gap-3 pb-4 mb-6 border-b border-soil/10">
                <div className="w-10 h-10 rounded-2xl bg-deep text-white flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-heading text-lg font-bold text-deep">
                    1. Village Delivery Address
                  </h2>
                  <p className="text-xs text-soil/70">
                    Delivered to your home or nearest FasalKart Gramin Kendra
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Farmer / Buyer Full Name"
                  placeholder="e.g. Ramesh Kulkarni"
                  value={address.fullName}
                  onChange={(e) =>
                    setAddress({ ...address, fullName: e.target.value })
                  }
                  required
                />
                <Input
                  label="Mobile Number"
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={address.phone}
                  onChange={(e) =>
                    setAddress({ ...address, phone: e.target.value })
                  }
                  required
                />
                <Input
                  label="Village / Post Office"
                  placeholder="e.g. Niphad"
                  value={address.village}
                  onChange={(e) =>
                    setAddress({ ...address, village: e.target.value })
                  }
                  required
                />
                <Input
                  label="Taluka / Tehsil"
                  placeholder="e.g. Niphad"
                  value={address.taluka}
                  onChange={(e) =>
                    setAddress({ ...address, taluka: e.target.value })
                  }
                />
                <Input
                  label="District"
                  placeholder="e.g. Nashik"
                  value={address.district}
                  onChange={(e) =>
                    setAddress({ ...address, district: e.target.value })
                  }
                  required
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="State"
                    placeholder="Maharashtra"
                    value={address.state}
                    onChange={(e) =>
                      setAddress({ ...address, state: e.target.value })
                    }
                  />
                  <Input
                    label="PIN Code"
                    placeholder="422303"
                    maxLength={6}
                    value={address.pincode}
                    onChange={(e) =>
                      setAddress({ ...address, pincode: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="mt-4 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-2xl px-4 py-3"
                >
                  {formError}
                </p>
              )}
            </Card>

            {/* Payment Selector (UI Only) */}
            <Card padding="lg">
              <div className="flex items-center justify-between gap-3 pb-4 mb-6 border-b border-soil/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-harvest text-soil-dark flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-heading text-lg font-bold text-deep">
                      2. Payment Method
                    </h2>
                    <p className="text-xs text-soil/70">
                      Choose UPI, Cash on Delivery, or Card (demo UI)
                    </p>
                  </div>
                </div>
                <Badge variant="cream" size="sm">
                  Mock UI
                </Badge>
              </div>

              <div className="space-y-3">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = method.icon;
                  const active = paymentMethod === method.id;
                  return (
                    <div
                      key={method.id}
                      onClick={() => setPaymentMethod(method.id)}
                      className={[
                        'rounded-2xl border-2 p-4 transition-all cursor-pointer',
                        active
                          ? 'bg-fresh/10 border-deep shadow-sm'
                          : 'bg-cream-soft border-soil/15 hover:border-fresh/60',
                      ].join(' ')}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          <div
                            className={[
                              'w-11 h-11 rounded-2xl flex items-center justify-center shrink-0',
                              active
                                ? 'bg-deep text-white'
                                : 'bg-white text-soil border border-soil/10',
                            ].join(' ')}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-heading text-sm sm:text-base font-bold text-deep">
                              {method.title}
                            </p>
                            <p className="text-xs text-soil/75">
                              {method.subtitle}
                            </p>
                          </div>
                        </div>

                        <span
                          className={[
                            'w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0',
                            active
                              ? 'border-deep bg-deep text-white'
                              : 'border-soil/30 bg-white',
                          ].join(' ')}
                        >
                          {active && <CheckCircle2 className="w-4 h-4" />}
                        </span>
                      </div>

                      {/* Conditional Payment Sub-UI */}
                      {active && method.id === 'upi' && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-4 pt-4 border-t border-deep/10 space-y-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex flex-wrap gap-2">
                            {['GPay', 'PhonePe', 'BHIM', 'Paytm'].map((app) => (
                              <span
                                key={app}
                                className="px-3 py-1 rounded-full bg-white border border-soil/15 text-xs font-heading font-semibold text-deep"
                              >
                                {app}
                              </span>
                            ))}
                          </div>
                          <Input
                            label="Enter UPI ID"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            placeholder="yourname@okaxis"
                          />
                        </motion.div>
                      )}

                      {active && method.id === 'card' && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-4 pt-4 border-t border-deep/10 grid grid-cols-1 sm:grid-cols-2 gap-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Input
                            containerClassName="sm:col-span-2"
                            label="Card Number"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                          />
                          <Input
                            label="Expiry (MM/YY)"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                          />
                          <Input
                            label="CVV"
                            type="password"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                          />
                        </motion.div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <Card padding="lg" className="space-y-5 shadow-soft-lg">
              <h2 className="font-heading text-lg font-bold text-deep pb-3 border-b border-soil/10">
                Order Summary ({items.length} items)
              </h2>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        className="w-12 h-12 rounded-xl object-cover border border-soil/10 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-heading font-semibold text-deep truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-soil/70">
                          Qty {item.qty} × ₹{item.price.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                    <span className="font-heading font-bold text-deep tabular-nums shrink-0">
                      ₹{(item.price * item.qty).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon Box */}
              <div className="pt-3 border-t border-soil/10">
                <div className="flex gap-2">
                  <Input
                    placeholder="Coupon (KISAN10 or FARM50)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    leftIcon={<Tag className="w-4 h-4 text-fresh-dark" />}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleApplyCoupon}
                  >
                    Apply
                  </Button>
                </div>
                {appliedCoupon && (
                  <p className="mt-1.5 text-xs font-semibold text-fresh-dark">
                    Coupon {appliedCoupon} applied (-₹{discount})
                  </p>
                )}
                {couponError && (
                  <p className="mt-1.5 text-xs text-soil/75">{couponError}</p>
                )}
              </div>

              {/* Totals */}
              <div className="pt-3 border-t border-soil/10 space-y-2 text-sm">
                <div className="flex justify-between text-soil/80">
                  <span>Items Subtotal</span>
                  <span className="font-semibold text-deep tabular-nums">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-fresh-dark font-semibold">
                    <span>Coupon Discount</span>
                    <span className="tabular-nums">-₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-soil/80">
                  <span>Village Delivery</span>
                  <span className="font-semibold text-deep">
                    {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                  </span>
                </div>
                <div className="pt-3 border-t border-soil/10 flex justify-between items-baseline">
                  <span className="font-heading text-base font-bold text-deep">
                    Total Payable
                  </span>
                  <span className="font-heading text-2xl font-extrabold text-deep tabular-nums">
                    ₹{finalTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
                rightIcon={<ArrowRight className="w-5 h-5" />}
              >
                {submitting ? 'Confirming Order...' : 'Place Order'}
              </Button>
            </Card>
          </div>
        </form>
      </div>
    </PageTransition>
  );
}

export default Checkout;
