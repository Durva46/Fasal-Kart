import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from '../lib/motion';
import { useLanguage, useLowDataMode } from '../hooks';
import { cn } from '../lib/cn';
import { MOBILE_NAV_LINKS } from './Header';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Full-screen mobile menu for the focused Citizen Service Navigator branch.
 */
export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const { language, setLanguage, options } = useLanguage();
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

          <nav aria-label="Mobile navigation links" className="my-auto py-8 flex flex-col gap-4">
            {MOBILE_NAV_LINKS.map((link, i) => (
              <motion.div
                key={link.to}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, ease: EDITORIAL_EASE }}
              >
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-baseline gap-4 font-display text-3xl leading-[1.2] transition-colors',
                      isActive ? 'text-ochre-400' : 'text-ivory-50 hover:text-sage-300'
                    )
                  }
                >
                  <span className="font-sans text-xs tracking-[0.14em] text-sage-300/80">
                    0{i + 1}
                  </span>
                  <span>{t(link.key)}</span>
                </NavLink>
              </motion.div>
            ))}
          </nav>

          <div className="pt-6 border-t border-ivory-50/15 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {options.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  className={cn(
                    'min-h-[44px] px-4 rounded-pill text-xs font-medium border transition-colors cursor-pointer',
                    language === opt.code
                      ? 'bg-ivory-50 text-forest-900 border-ivory-50'
                      : 'border-ivory-50/25 text-ivory-50/85 hover:border-ivory-50'
                  )}
                >
                  {opt.nativeName}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleLowData}
              aria-pressed={isLowData}
              className="w-full min-h-[48px] px-6 rounded-pill border border-ivory-50/35 text-ivory-50 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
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
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
