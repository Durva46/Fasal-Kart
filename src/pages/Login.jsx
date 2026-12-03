import { useState } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Phone,
  ShieldCheck,
  Tractor,
  ShoppingBag,
  ArrowRight,
  KeyRound,
  Sparkles,
  User,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { PageTransition, Button, Input, Badge } from '../components';

/**
 * Animated SVG farm landscape illustration for the Login split panel.
 */
function AnimatedFarmIllustration() {
  return (
    <div className="relative w-full h-full min-h-[320px] lg:min-h-[540px] rounded-3xl overflow-hidden bg-gradient-to-b from-[#144918] via-[#1B5E20] to-[#2E7D32] p-7 sm:p-10 text-white flex flex-col justify-between">
      {/* Subtle Glow & Rising Sun */}
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-12 right-8 w-44 h-44 rounded-full bg-harvest/30 pointer-events-none"
      />

      {/* Floating Leaves */}
      {[
        { left: '14%', top: '26%', delay: 0 },
        { left: '78%', top: '20%', delay: 1.2 },
        { left: '62%', top: '42%', delay: 2.1 },
      ].map((leaf, i) => (
        <motion.svg
          key={i}
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          style={{ left: leaf.left, top: leaf.top }}
          animate={{ y: [0, -14, 0], rotate: [0, 18, -10, 0] }}
          transition={{
            duration: 6 + i,
            delay: leaf.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute opacity-75 pointer-events-none"
        >
          <path
            d="M20 4C12 4 5.5 8.5 4 16.5C3.7 18.1 4.9 19.5 6.5 19.3C14.5 18.2 19.5 12 20 4Z"
            fill="#F9A825"
          />
        </motion.svg>
      ))}

      {/* Top Copy */}
      <div className="relative z-10 space-y-4">
        <Badge
          variant="gold"
          icon={<Sparkles className="w-3.5 h-3.5" />}
          className="bg-harvest text-soil-dark border-none font-bold"
        >
          Namaste Kisan
        </Badge>
        <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight text-white">
          Your Digital Krishi Kendra & Direct Mandi
        </h2>
        <p className="text-sm sm:text-base text-deep-100/90 max-w-md leading-relaxed">
          Sign in with your mobile number to track harvest bids, check village
          deliveries, and manage instant bank payouts.
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          {['10,000+ Farmers', 'Zero Middlemen', '24h Bank Payout'].map(
            (pill) => (
              <span
                key={pill}
                className="px-3 py-1 rounded-full bg-white/15 text-xs font-medium text-cream"
              >
                {pill}
              </span>
            )
          )}
        </div>
      </div>

      {/* Bottom Animated Wheat & Hills SVG */}
      <div className="relative z-10 mt-8 -mx-7 sm:-mx-10 -mb-7 sm:-mb-10">
        <svg viewBox="0 0 600 170" className="w-full h-36 sm:h-44 block" fill="none">
          {/* Rising Sun */}
          <circle cx="480" cy="68" r="34" fill="#F9A825" fillOpacity="0.9" />
          {/* Rolling Hills */}
          <path
            d="M0 115 Q160 65 320 110 T600 95 L600 170 L0 170 Z"
            fill="#4CAF50"
            fillOpacity="0.55"
          />
          <path
            d="M0 132 Q200 100 400 135 T600 120 L600 170 L0 170 Z"
            fill="#0D3813"
          />
          {/* Swaying Wheat Stalks */}
          {[70, 120, 170, 230, 360, 420, 510].map((x, idx) => (
            <motion.g
              key={x}
              style={{ originX: `${x}px`, originY: '148px' }}
              animate={{ rotate: [-4, 4, -4] }}
              transition={{
                duration: 3.4 + idx * 0.25,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <line
                x1={x}
                y1="148"
                x2={x}
                y2="92"
                stroke="#A9D9AC"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <ellipse cx={x - 4} cy="96" rx="3.2" ry="6" transform={`rotate(-20 ${x - 4} 96)`} fill="#F9A825" />
              <ellipse cx={x + 4} cy="98" rx="3.2" ry="6" transform={`rotate(20 ${x + 4} 98)`} fill="#FBC02D" />
              <ellipse cx={x - 4} cy="108" rx="3" ry="5.5" transform={`rotate(-20 ${x - 4} 108)`} fill="#F9A825" />
              <ellipse cx={x + 4} cy="110" rx="3" ry="5.5" transform={`rotate(20 ${x + 4} 110)`} fill="#FBC02D" />
            </motion.g>
          ))}
        </svg>
      </div>
    </div>
  );
}

/**
 * Split-layout Login & Sign Up page with Farmer/Buyer role toggle and Phone + OTP (1234).
 */
export function Login() {
  const { isAuthenticated, loginWithOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || '/dashboard';

  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [role, setRole] = useState('Farmer'); // 'Farmer' | 'Buyer'
  const [step, setStep] = useState('phone'); // 'phone' | 'otp'

  const [name, setName] = useState('');
  const [village, setVillage] = useState('');
  const [phone, setPhone] = useState('9823012345');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={redirectPath} replace />;
  }

  const handleSendOtp = (e) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setError('');
    setStep('otp');
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const res = loginWithOtp({
      phone,
      otp,
      role,
      name: mode === 'signup' ? name : '',
      village: mode === 'signup' ? village : '',
    });

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setError('');
    navigate(redirectPath, { replace: true });
  };

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-card rounded-4xl p-4 sm:p-6 border border-soil/10 shadow-soft-lg">
          {/* Left Animated Farm Illustration */}
          <div className="lg:col-span-6">
            <AnimatedFarmIllustration />
          </div>

          {/* Right Auth Form */}
          <div className="lg:col-span-6 flex flex-col justify-center p-2 sm:p-6 lg:p-8 space-y-6">
            {/* Login / Sign Up Switch */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-deep">
                  {mode === 'login' ? 'Welcome Back' : 'Create Kisan Account'}
                </h1>
                <p className="text-sm text-soil/75 mt-1">
                  Quick mobile OTP access · No password needed
                </p>
              </div>

              <div className="inline-flex rounded-2xl bg-cream-soft border border-soil/10 p-1">
                {['login', 'signup'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMode(m);
                      setError('');
                    }}
                    className={[
                      'px-3.5 py-2 rounded-xl font-heading text-xs font-bold capitalize transition-colors cursor-pointer',
                      mode === m
                        ? 'bg-deep text-white'
                        : 'text-soil hover:text-deep',
                    ].join(' ')}
                  >
                    {m === 'login' ? 'Login' : 'Sign Up'}
                  </button>
                ))}
              </div>
            </div>

            {/* Farmer / Buyer Role Toggle */}
            <div>
              <p className="font-heading text-xs font-bold uppercase tracking-wider text-soil/70 mb-2">
                Select Your Role
              </p>
              <div className="grid grid-cols-2 gap-2.5 bg-cream-soft p-1.5 rounded-2xl border border-soil/10">
                {[
                  { id: 'Farmer', label: 'Farmer / Kisan', icon: Tractor },
                  { id: 'Buyer', label: 'Buyer / Trader', icon: ShoppingBag },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = role === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRole(item.id)}
                      className={[
                        'relative min-h-[48px] px-4 py-2.5 rounded-xl font-heading text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer',
                        active ? 'text-white' : 'text-soil hover:text-deep',
                      ].join(' ')}
                    >
                      {active && (
                        <motion.span
                          layoutId="auth-role-pill"
                          transition={{
                            type: 'spring',
                            stiffness: 380,
                            damping: 30,
                          }}
                          className="absolute inset-0 rounded-xl bg-deep shadow-sm"
                        />
                      )}
                      <Icon className="w-4 h-4 relative z-10" />
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 1: Phone / Step 2: OTP */}
            <AnimatePresence mode="wait">
              {step === 'phone' ? (
                <motion.form
                  key="step-phone"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.22 }}
                  onSubmit={handleSendOtp}
                  className="space-y-4"
                >
                  {mode === 'signup' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <Input
                        label="Full Name"
                        placeholder="e.g. Ramesh Kulkarni"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        leftIcon={<User className="w-4 h-4 text-fresh-dark" />}
                      />
                      <Input
                        label="Village / Town"
                        placeholder="e.g. Niphad, Nashik"
                        value={village}
                        onChange={(e) => setVillage(e.target.value)}
                        leftIcon={<MapPin className="w-4 h-4 text-fresh-dark" />}
                      />
                    </div>
                  )}

                  <Input
                    label="Mobile Number (+91)"
                    type="tel"
                    maxLength={10}
                    placeholder="Enter 10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    leftIcon={<Phone className="w-4 h-4 text-fresh-dark" />}
                    helperText="We'll send a 4-digit verification code (Demo OTP: 1234)"
                    required
                  />

                  {error && (
                    <p
                      role="alert"
                      className="text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-2xl px-4 py-2.5"
                    >
                      {error}
                    </p>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    rightIcon={<ArrowRight className="w-5 h-5" />}
                  >
                    Send OTP
                  </Button>
                </motion.form>
              ) : (
                <motion.form
                  key="step-otp"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.22 }}
                  onSubmit={handleVerifyOtp}
                  className="space-y-4"
                >
                  <div className="rounded-2xl bg-deep-50/70 border border-fresh/30 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="text-deep font-medium">
                      OTP sent to <strong>+91 {phone}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setStep('phone');
                        setError('');
                      }}
                      className="font-heading font-bold text-deep underline cursor-pointer"
                    >
                      Change
                    </button>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-heading text-sm font-semibold text-soil">
                        Enter 4-Digit OTP
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setOtp('1234');
                          setError('');
                        }}
                        className="text-xs font-heading font-bold text-fresh-dark hover:text-deep cursor-pointer"
                      >
                        Auto-fill Demo OTP (1234)
                      </button>
                    </div>
                    <Input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="Enter 1234"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      leftIcon={<KeyRound className="w-4 h-4 text-fresh-dark" />}
                      className="tracking-[0.4em] font-heading font-bold text-lg"
                      required
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-2xl px-4 py-2.5"
                    >
                      {error}
                    </p>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    leftIcon={<ShieldCheck className="w-5 h-5" />}
                  >
                    Verify & Continue as {role}
                  </Button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default Login;
