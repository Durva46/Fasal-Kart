import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, ShoppingBag, Globe } from 'lucide-react';
import { useLanguage, useCart, useScrollProgress, useAuth } from '../hooks';
import { EDITORIAL_EASE } from '../lib/motion';
import { cn } from '../lib/cn';
import { Button } from './ui/Button';
import { MobileMenu } from './MobileMenu';

export const NAV_LINKS = [
  { to: '/marketplace', key: 'nav.marketplace', label: 'Marketplace' },
  { to: '/market-prices', key: 'nav.marketPrices', label: 'Market Prices' },
  { to: '/weather', key: 'nav.weather', label: 'Weather' },
  { to: '/advisory', key: 'nav.advisory', label: 'Advisory' },
  { to: '/about', key: 'nav.about', label: 'About' },
];

/**
 * Editorial sticky/fixed header: transparent at top, blurred ivory on scroll
 * with a 1px bottom hairline and an integrated scroll progress indicator.
 */
export function Header() {
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const langRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();

  const { language, setLanguage, options } = useLanguage();
  const { totalCount, openDrawer } = useCart();
  const { isAuthenticated } = useAuth();
  const { progress } = useScrollProgress();

  const isLightOnHero = !scrolled && location.pathname === '/';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setLangOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-40 transition-all duration-500 ease-editorial',
          scrolled
            ? 'bg-ivory-50/85 backdrop-blur-md border-b border-ink-900/12 py-3.5'
            : 'bg-transparent border-b border-transparent py-5'
        )}
      >
        <div className="editorial-container flex items-center justify-between gap-6">
          {/* Serif Wordmark */}
          <Link
            to="/"
            className={cn(
              'font-display text-2xl sm:text-[26px] font-normal tracking-tight shrink-0 transition-colors duration-500 ease-editorial',
              isLightOnHero ? 'text-ivory-50' : 'text-forest-900'
            )}
          >
            FasalKart
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-8"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'group relative py-1 font-sans text-sm tracking-tight transition-colors duration-300',
                    isLightOnHero
                      ? isActive
                        ? 'text-ivory-50 font-medium'
                        : 'text-ivory-50/80 hover:text-ivory-50'
                      : isActive
                      ? 'text-forest-900 font-medium'
                      : 'text-ink-900/75 hover:text-ink-900'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{t(link.key)}</span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute left-0 -bottom-0.5 h-px w-full origin-left transition-transform duration-500 ease-editorial',
                        isLightOnHero ? 'bg-ivory-50' : 'bg-forest-900',
                        isActive
                          ? 'scale-x-100'
                          : 'scale-x-0 group-hover:scale-x-100'
                      )}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Language Selector */}
            <div ref={langRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setLangOpen((prev) => !prev)}
                aria-expanded={langOpen}
                aria-label="Select language"
                className={cn(
                  'min-h-[40px] px-3 py-1.5 rounded-pill border text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-300 cursor-pointer',
                  isLightOnHero
                    ? 'border-ivory-50/30 hover:border-ivory-50 text-ivory-50'
                    : 'border-ink-900/15 hover:border-forest-900 text-ink-900'
                )}
              >
                <Globe
                  className={cn(
                    'w-3.5 h-3.5',
                    isLightOnHero ? 'text-ivory-50/75' : 'text-stone-500'
                  )}
                  strokeWidth={1.5}
                />
                <span>{language}</span>
                <ChevronDown
                  strokeWidth={1.5}
                  className={cn(
                    'w-3.5 h-3.5 transition-transform duration-300',
                    isLightOnHero ? 'text-ivory-50/75' : 'text-stone-500',
                    langOpen && 'rotate-180'
                  )}
                />
              </button>

              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="absolute right-0 mt-2 w-40 rounded-card bg-ivory-50 border border-ink-900/15 py-1.5 z-50"
                  >
                    {options.map((opt) => {
                      const active = opt.code === language;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          onClick={() => {
                            setLanguage(opt.code);
                            setLangOpen(false);
                          }}
                          className={cn(
                            'w-full px-4 py-2 text-left text-xs flex items-center justify-between transition-colors cursor-pointer',
                            active
                              ? 'text-forest-900 font-medium bg-sage-300/25'
                              : 'text-ink-900/80 hover:bg-ink-900/[0.04]'
                          )}
                        >
                          <span>{opt.nativeName}</span>
                          <span className="text-[11px] text-stone-500">
                            {opt.shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Cart Trigger */}
            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open cart (${totalCount} items)`}
              className={cn(
                'relative min-h-[40px] px-3 rounded-pill border inline-flex items-center gap-2 text-xs font-medium transition-colors duration-300 cursor-pointer',
                isLightOnHero
                  ? 'border-ivory-50/30 hover:border-ivory-50 text-ivory-50'
                  : 'border-ink-900/15 hover:border-forest-900 text-ink-900'
              )}
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
              <span className="tabular-nums">{totalCount}</span>
            </button>

            {/* Sign in / Dashboard Button (Desktop) */}
            <div className="hidden sm:inline-flex">
              <Button
                variant={isLightOnHero ? 'secondary' : 'primary'}
                size="sm"
                arrow="none"
                to={isAuthenticated ? '/dashboard' : '/sign-in'}
                className={
                  isLightOnHero
                    ? 'bg-ivory-50 text-forest-900 border-ivory-50 hover:bg-sage-300 hover:border-sage-300'
                    : undefined
                }
              >
                {isAuthenticated ? t('nav.dashboard') : t('nav.signIn')}
              </Button>
            </div>

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className={cn(
                'lg:hidden min-h-[44px] min-w-[44px] rounded-pill border inline-flex items-center justify-center transition-colors cursor-pointer',
                isLightOnHero
                  ? 'border-ivory-50/30 hover:border-ivory-50 text-ivory-50'
                  : 'border-ink-900/15 hover:border-forest-900 text-ink-900'
              )}
            >
              <Menu className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Thin Scroll Progress Indicator Under Header */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: progress }}
          className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-forest-900 origin-left pointer-events-none"
        />
      </header>

      <MobileMenu isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}
