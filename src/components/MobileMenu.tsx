import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X, ShoppingBag } from 'lucide-react';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from '../lib/motion';
import { useLanguage, useCart, useAuth, useLowDataMode } from '../hooks';
import { cn } from '../lib/cn';
import { Button } from './ui/Button';
import { MOBILE_NAV_LINKS } from './Header';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Full-screen Forest 900 mobile menu featuring large Fraunces typography
 * and staggered line-by-line masked reveal.
 */
export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const { language, setLanguage, options } = useLanguage();
  const { totalCount, openDrawer } = useCart();
  const { isAuthenticated } = useAuth();
  const { isLowData, toggleLowData } = useLowDataMode();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: EDITORIAL_DURATION.fast, ease: EDITORIAL_EASE }}
          className="fixed inset-0 z-50 bg-forest-900 text-ivory-50 flex flex-col justify-between overflow-y-auto px-6 py-6 sm:px-10"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between pb-6 border-b border-ivory-50/15">
            <span className="font-display text-2xl tracking-tight text-ivory-50">
              FasalKart
            </span>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="w-11 h-11 rounded-pill border border-ivory-50/25 hover:border-ivory-50 text-ivory-50 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          {/* Large Staggered Links */}
          <nav aria-label="Mobile links" className="my-auto py-8 space-y-2">
            {MOBILE_NAV_LINKS.map((link, index) => (
              <div
                key={link.to}
                className="overflow-hidden border-b border-ivory-50/10 py-2"
              >
                <motion.div
                  initial={shouldReduceMotion ? { y: 0, opacity: 1 } : { y: '110%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { y: '-40%', opacity: 0 }}
                  transition={{
                    duration: EDITORIAL_DURATION.base,
                    delay: shouldReduceMotion ? 0 : 0.08 + index * 0.06,
                    ease: EDITORIAL_EASE,
                  }}
                >
                  <NavLink
                    to={link.to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      cn(
                        'block font-display text-4xl sm:text-5xl tracking-tight leading-tight transition-colors duration-300',
                        isActive
                          ? 'text-ochre-500'
                          : 'text-ivory-50 hover:text-sage-300'
                      )
                    }
                  >
                    {t(link.key)}
                  </NavLink>
                </motion.div>
              </div>
            ))}
          </nav>

          {/* Bottom Language & Actions */}
          <div className="pt-6 border-t border-ivory-50/15 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {options.map((opt) => {
                const active = opt.code === language;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code)}
                    className={cn(
                      'min-h-[38px] px-3.5 py-1.5 rounded-[4px] border text-xs font-medium transition-colors cursor-pointer',
                      active
                        ? 'bg-ivory-50 text-forest-900 border-ivory-50'
                        : 'border-ivory-50/20 text-ivory-50/80 hover:border-ivory-50'
                    )}
                  >
                    {opt.nativeName}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={toggleLowData}
                aria-pressed={isLowData}
                className={
                  isLowData
                    ? 'min-h-[48px] px-6 rounded-pill border border-ochre-400 bg-ochre-500/20 text-ivory-50 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer'
                    : 'min-h-[48px] px-6 rounded-pill border border-ivory-50/30 text-ivory-50 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer'
                }
              >
                <span
                  className={
                    isLowData
                      ? 'w-2 h-2 rounded-full bg-ochre-400'
                      : 'w-2 h-2 rounded-full bg-ivory-50/45'
                  }
                />
                <span>{isLowData ? t('lowData.navOn') : t('lowData.navToggle')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  openDrawer();
                }}
                className="min-h-[48px] px-6 rounded-pill border border-ivory-50/30 text-ivory-50 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                <span>{t('nav.cart')} ({totalCount})</span>
              </button>

              <Button
                variant="secondary"
                size="md"
                to={isAuthenticated ? '/dashboard' : '/sign-in'}
                onClick={onClose}
                className="bg-ivory-50 text-forest-900 border-ivory-50 hover:bg-sage-300 hover:border-sage-300"
              >
                {isAuthenticated ? t('nav.dashboard') : t('nav.signIn')}
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
