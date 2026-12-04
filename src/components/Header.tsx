import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Check, ChevronDown, Menu, ShoppingBag, Globe } from 'lucide-react';
import {
  useLanguage,
  useCart,
  useScrollProgress,
  useAuth,
  useCropCalendar,
  useLowDataMode,
} from '../hooks';
import type { LocaleKey } from '../lib/cropCalendar';
import { EDITORIAL_EASE } from '../lib/motion';
import { cn } from '../lib/cn';
import { Button } from './ui/Button';
import { MobileMenu } from './MobileMenu';

export const NAV_LINKS = [
  { to: '/marketplace', key: 'nav.marketplace', label: 'Marketplace' },
  { to: '/market-prices', key: 'nav.marketPrices', label: 'Market Prices' },
  { to: '/weather', key: 'nav.weather', label: 'Weather' },
  { to: '/advisory', key: 'nav.advisory', label: 'Advisory' },
  { to: '/crop-calendar', key: 'nav.cropCalendar', label: 'Crop Calendar' },
  { to: '/about', key: 'nav.about', label: 'About' },
];

export const MOBILE_NAV_LINKS = NAV_LINKS;

const COMPACT_PRIMARY_LINKS = NAV_LINKS.slice(0, 3);
const COMPACT_OVERFLOW_LINKS = NAV_LINKS.slice(3, 5);
const ABOUT_LINK = NAV_LINKS[5];

function EditorialNavLink({
  to,
  label,
  isLightOnHero,
}: {
  to: string;
  label: string;
  isLightOnHero: boolean;
}) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'group relative py-1 font-sans text-sm tracking-tight whitespace-nowrap transition-colors duration-300',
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
          <span>{label}</span>
          <span
            aria-hidden="true"
            className={cn(
              'absolute left-0 -bottom-0.5 h-px w-full origin-left transition-transform duration-500 ease-editorial',
              isLightOnHero ? 'bg-ivory-50' : 'bg-forest-900',
              isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
            )}
          />
        </>
      )}
    </NavLink>
  );
}

/**
 * Editorial sticky/fixed header: transparent at top, blurred ivory on scroll
 * with a 1px bottom hairline and an integrated scroll progress indicator.
 */
export function Header() {
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const langRef = useRef<HTMLDivElement | null>(null);
  const alertsRef = useRef<HTMLDivElement | null>(null);
  const moreRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();

  const isOverflowActive = COMPACT_OVERFLOW_LINKS.some(
    (item) => location.pathname === item.to
  );

  const { language, setLanguage, options } = useLanguage();
  const localeKey = language.toLowerCase() as LocaleKey;
  const { isLowData, toggleLowData } = useLowDataMode();
  const { totalCount, openDrawer } = useCart();
  const { isAuthenticated } = useAuth();
  const { dueSoonTasks, toggleTaskDone } = useCropCalendar();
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
    setAlertsOpen(false);
    setMoreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
      if (alertsRef.current && !alertsRef.current.contains(e.target as Node)) {
        setAlertsOpen(false);
      }
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangOpen(false);
        setAlertsOpen(false);
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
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
        <div className="editorial-container flex items-center justify-between gap-3 xl:gap-6">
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

          {/* Desktop Navigation (1200px–1920px: all links inline) */}
          <nav
            aria-label="Primary navigation"
            className="hidden min-[1200px]:flex items-center gap-5 min-[1340px]:gap-7"
          >
            {NAV_LINKS.map((link) => (
              <EditorialNavLink
                key={link.to}
                to={link.to}
                label={t(link.key)}
                isLightOnHero={isLightOnHero}
              />
            ))}
          </nav>

          {/* Compact Desktop Navigation (1024px–1199px: overflow into More dropdown) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex min-[1200px]:hidden items-center gap-4"
          >
            {COMPACT_PRIMARY_LINKS.map((link) => (
              <EditorialNavLink
                key={link.to}
                to={link.to}
                label={t(link.key)}
                isLightOnHero={isLightOnHero}
              />
            ))}

            <div ref={moreRef} className="relative">
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                className={cn(
                  'group relative py-1 font-sans text-sm tracking-tight whitespace-nowrap inline-flex items-center gap-1 transition-colors duration-300 cursor-pointer',
                  isLightOnHero
                    ? isOverflowActive
                      ? 'text-ivory-50 font-medium'
                      : 'text-ivory-50/80 hover:text-ivory-50'
                    : isOverflowActive
                    ? 'text-forest-900 font-medium'
                    : 'text-ink-900/75 hover:text-ink-900'
                )}
              >
                <span>{t('nav.more')}</span>
                <ChevronDown
                  strokeWidth={1.5}
                  className={cn(
                    'w-3.5 h-3.5 transition-transform duration-300',
                    moreOpen && 'rotate-180'
                  )}
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute left-0 -bottom-0.5 h-px w-full origin-left transition-transform duration-500 ease-editorial',
                    isLightOnHero ? 'bg-ivory-50' : 'bg-forest-900',
                    isOverflowActive || moreOpen
                      ? 'scale-x-100'
                      : 'scale-x-0 group-hover:scale-x-100'
                  )}
                />
              </button>

              <AnimatePresence>
                {moreOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="absolute left-0 mt-2 w-48 rounded-card bg-ivory-50 border border-ink-900/15 py-1.5 z-50"
                  >
                    {COMPACT_OVERFLOW_LINKS.map((link) => (
                      <NavLink
                        key={link.to}
                        to={link.to}
                        role="menuitem"
                        onClick={() => setMoreOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            'block w-full px-4 py-2 text-left text-xs transition-colors',
                            isActive
                              ? 'text-forest-900 font-medium bg-sage-300/25'
                              : 'text-ink-900/80 hover:bg-ink-900/[0.04]'
                          )
                        }
                      >
                        {t(link.key)}
                      </NavLink>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <EditorialNavLink
              to={ABOUT_LINK.to}
              label={t(ABOUT_LINK.key)}
              isLightOnHero={isLightOnHero}
            />
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 xl:gap-3 shrink-0">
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

            {/* In-App Notification Center (Due Today / Tomorrow) */}
            <div ref={alertsRef} className="relative">
              <button
                type="button"
                onClick={() => setAlertsOpen((prev) => !prev)}
                aria-expanded={alertsOpen}
                aria-label={t('calendar.reminders.navAriaLabel', {
                  count: dueSoonTasks.length,
                })}
                className={cn(
                  'relative min-h-[40px] min-w-[40px] px-2.5 rounded-pill border inline-flex items-center justify-center transition-colors duration-300 cursor-pointer',
                  isLightOnHero
                    ? 'border-ivory-50/30 hover:border-ivory-50 text-ivory-50'
                    : 'border-ink-900/15 hover:border-forest-900 text-ink-900'
                )}
              >
                <Bell className="w-4 h-4" strokeWidth={1.5} />
                {dueSoonTasks.length > 0 && (
                  <span className="ml-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-ochre-500 text-ivory-50 text-[10px] font-semibold tabular-nums">
                    {dueSoonTasks.length}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {alertsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                    className="absolute right-0 mt-2 w-72 sm:w-80 rounded-card bg-ivory-50 border border-ink-900/15 shadow-xl p-3.5 space-y-3 z-50 text-ink-900"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-ink-900/10">
                      <span className="font-sans text-xs font-semibold text-forest-900">
                        {t('calendar.reminders.centerTitle')}
                      </span>
                      <Link
                        to="/crop-calendar"
                        onClick={() => setAlertsOpen(false)}
                        className="text-[11px] font-medium text-forest-700 underline underline-offset-4 decoration-ochre-500"
                      >
                        {t('calendar.reminders.openCalendar')}
                      </Link>
                    </div>

                    {dueSoonTasks.length === 0 ? (
                      <p className="text-xs text-stone-500 py-2">
                        {t('calendar.reminders.emptyNotice')}
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {dueSoonTasks.map((task) => (
                          <div
                            key={task.taskId}
                            className="rounded-[8px] border border-ink-900/10 bg-white p-2.5 flex items-start justify-between gap-2"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <p className="text-[10px] uppercase tracking-[0.1em] text-ochre-500 font-medium">
                                {task.daysFromToday === 0
                                  ? t('calendar.status.today')
                                  : t('calendar.status.tomorrow')}{' '}
                                · {task.cropName[localeKey] || task.cropName.en}
                              </p>
                              <p className="text-xs font-medium text-ink-900 leading-snug">
                                {task.title[localeKey] || task.title.en}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleTaskDone(task.taskId)}
                              aria-label={t('calendar.markDone')}
                              className="w-7 h-7 rounded-full border border-ink-900/15 hover:border-forest-900 hover:bg-forest-900 hover:text-ivory-50 inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" strokeWidth={2} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Low Data Mode Toggle */}
            <button
              type="button"
              onClick={toggleLowData}
              aria-pressed={isLowData}
              aria-label={t('lowData.toggleAria')}
              className={cn(
                'hidden md:inline-flex min-h-[40px] px-3 rounded-pill border items-center gap-2 text-xs font-medium transition-colors duration-300 cursor-pointer',
                isLowData
                  ? isLightOnHero
                    ? 'border-ochre-400 bg-ochre-500/20 text-ivory-50'
                    : 'border-forest-900 bg-forest-900 text-ivory-50'
                  : isLightOnHero
                    ? 'border-ivory-50/30 hover:border-ivory-50 text-ivory-50'
                    : 'border-ink-900/15 hover:border-forest-900 text-ink-900'
              )}
            >
              <span
                className={cn(
                  'w-2 h-2 rounded-full',
                  isLowData ? 'bg-ochre-400' : 'bg-current opacity-40'
                )}
              />
              <span>{isLowData ? t('lowData.navOn') : t('lowData.navToggle')}</span>
            </button>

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
