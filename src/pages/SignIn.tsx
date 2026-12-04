import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useAuth, useLowDataMode, type UserRole } from '../hooks';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from '../lib/motion';
import { getOptimizedImageProps } from '../lib/imageOptimizer';
import { cn } from '../lib/cn';
import { PageTransition, Display, Body, Label, Input, Button } from '../components';

const AUTH_PHOTO =
  'https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?auto=format&fit=crop&w=1400&q=85';

/**
 * Editorial split-layout Sign in / Sign up page with large farmland photograph,
 * Farmer / Buyer role selector, and Phone + OTP (mock: 1234) flow.
 */
export function SignIn() {
  const { t } = useTranslation();
  const { isAuthenticated, loginWithOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const { isLowData } = useLowDataMode();

  const redirectTo =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname || '/dashboard';

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [role, setRole] = useState<UserRole>('Farmer');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');

  const [name, setName] = useState('');
  const [village, setVillage] = useState('');
  const [phone, setPhone] = useState('9823012345');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSendOtp = (e: FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError(t('auth.invalidPhone'));
      return;
    }
    setError('');
    setStep('otp');
  };

  const handleVerifyOtp = (e: FormEvent) => {
    e.preventDefault();
    const res = loginWithOtp({
      phone,
      otp,
      role,
      name: mode === 'signup' ? name : undefined,
      village: mode === 'signup' ? village : undefined,
    });

    if (!res.ok) {
      setError(t('auth.verificationFailed'));
      return;
    }

    setError('');
    navigate(redirectTo, { replace: true });
  };

  return (
    <PageTransition>
      <div className="pt-28 lg:pt-36 pb-section-sm lg:pb-section-lg bg-ivory-50">
        <div className="editorial-container">
          <div className="editorial-grid gap-y-12 items-stretch">
            {/* Left Large Photograph */}
            <div className="col-span-12 lg:col-span-6">
              <div className="relative h-full min-h-[340px] lg:min-h-[600px] rounded-card overflow-hidden border border-ink-900/12 bg-forest-900">
                <img
                  {...getOptimizedImageProps(AUTH_PHOTO, {
                    isLowData,
                    widthNormal: 1100,
                    widthLow: 480,
                    sizes: '(max-width: 1024px) 100vw, 50vw',
                  })}
                  alt="Indian grower standing in sunlit agricultural field"
                  decoding="async"
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-forest-900/35" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 bg-gradient-to-t from-forest-900/80 to-transparent text-ivory-50 space-y-2">
                  <Label className="text-sage-300" accent>
                    {t('auth.photoEyebrow')}
                  </Label>
                  <p className="font-display text-2xl sm:text-3xl leading-snug">
                    {t('auth.photoHeadline')}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Minimal Form */}
            <div
              data-tour-id="tour-dashboard"
              className="col-span-12 lg:col-span-5 lg:col-start-8 flex flex-col justify-center space-y-8 py-4"
            >
              {/* Mode Switch */}
              <div className="flex items-baseline justify-between gap-4 pb-6 border-b border-ink-900/12">
                <div className="space-y-2">
                  <Label accent>{t('auth.eyebrow')}</Label>
                  <Display size="lg">
                    {mode === 'signin'
                      ? t('auth.signInTitle')
                      : t('auth.signUpTitle')}
                  </Display>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
                    setError('');
                  }}
                  className="text-xs font-medium text-forest-900 hover:underline shrink-0 cursor-pointer"
                >
                  {mode === 'signin'
                    ? t('auth.toggleToSignUp')
                    : t('auth.toggleToSignIn')}
                </button>
              </div>

              {/* Farmer / Buyer Role Selector */}
              <div className="space-y-3">
                <Label>{t('auth.roleLabel')}</Label>
                <div className="grid grid-cols-2 gap-3">
                  {(['Farmer', 'Buyer'] as const).map((item) => {
                    const active = role === item;
                    const roleText =
                      item === 'Farmer'
                        ? t('auth.roleFarmer')
                        : t('auth.roleBuyer');
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setRole(item)}
                        aria-pressed={active}
                        className={cn(
                          'min-h-[46px] px-4 rounded-card border text-sm font-medium transition-colors duration-300 cursor-pointer',
                          active
                            ? 'bg-forest-900 text-ivory-50 border-forest-900'
                            : 'bg-transparent text-ink-900 border-ink-900/20 hover:border-forest-900'
                        )}
                      >
                        {roleText}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Phone + OTP Steps */}
              <AnimatePresence mode="wait">
                {step === 'phone' ? (
                  <motion.form
                    key="step-phone"
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{
                      duration: EDITORIAL_DURATION.fast,
                      ease: EDITORIAL_EASE,
                    }}
                    onSubmit={handleSendOtp}
                    className="space-y-5"
                  >
                    {mode === 'signup' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                          label={t('auth.fullName')}
                          placeholder="Ramesh Kulkarni"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                        />
                        <Input
                          label={t('auth.village')}
                          placeholder="Niphad"
                          value={village}
                          onChange={(e) => setVillage(e.target.value)}
                        />
                      </div>
                    )}

                    <Input
                      label={t('auth.phoneLabel')}
                      type="tel"
                      maxLength={10}
                      placeholder={t('auth.phonePlaceholder')}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      helperText={t('auth.otpHelper')}
                      required
                    />

                    {error && (
                      <p role="alert" className="text-xs text-red-700">
                        {error}
                      </p>
                    )}

                    <Button type="submit" variant="primary" size="lg" className="w-full">
                      {t('auth.sendOtp')}
                    </Button>
                  </motion.form>
                ) : (
                  <motion.form
                    key="step-otp"
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{
                      duration: EDITORIAL_DURATION.fast,
                      ease: EDITORIAL_EASE,
                    }}
                    onSubmit={handleVerifyOtp}
                    className="space-y-5"
                  >
                    <div className="py-3 border-y border-ink-900/12 flex items-center justify-between text-xs">
                      <Body size="sm" tone="ink">
                        {t('auth.otpSent', { phone })}
                      </Body>
                      <button
                        type="button"
                        onClick={() => {
                          setStep('phone');
                          setError('');
                        }}
                        className="text-forest-900 font-medium hover:underline cursor-pointer"
                      >
                        {t('auth.editNumber')}
                      </button>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>{t('auth.otpLabel')}</Label>
                        <button
                          type="button"
                          onClick={() => {
                            setOtp('1234');
                            setError('');
                          }}
                          className="text-xs text-ochre-500 font-medium hover:underline cursor-pointer"
                        >
                          {t('auth.useDemoCode')}
                        </button>
                      </div>
                      <Input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        placeholder="1234"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        className="tracking-[0.35em] font-medium"
                        required
                      />
                    </div>

                    {error && (
                      <p role="alert" className="text-xs text-red-700">
                        {error}
                      </p>
                    )}

                    <Button type="submit" variant="primary" size="lg" className="w-full">
                      {t('auth.verifyAndContinue', {
                        role:
                          role === 'Farmer'
                            ? t('auth.roleFarmer')
                            : t('auth.roleBuyer'),
                      })}
                    </Button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default SignIn;
