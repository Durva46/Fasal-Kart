import { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ShoppingCart,
  Globe,
  LogIn,
  Menu,
  X,
  ChevronDown,
  Check,
  Home,
  Store,
  TrendingUp,
  CloudSun,
  Sprout,
  LayoutDashboard,
  User,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Button } from './ui/Button';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';

/**
 * Sticky responsive navigation bar with scroll glassmorphism,
 * cart badge, multi-language switcher, and mobile drawer.
 */
export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef(null);
  const location = useLocation();

  const { totalCount, openDrawer } = useCart();
  const { language, setLanguage, languages, t } = useLanguage();
  const { user, isAuthenticated } = useAuth();

  const navItems = [
    { to: '/', label: t.home, icon: Home, end: true },
    { to: '/marketplace', label: t.marketplace, icon: Store },
    { to: '/mandi-rates', label: t.mandiRates, icon: TrendingUp },
    { to: '/weather', label: t.weather, icon: CloudSun },
    { to: '/advisory', label: t.advisory, icon: Sprout },
    { to: '/dashboard', label: t.dashboard, icon: LayoutDashboard },
  ];

  // Glassmorphism activation on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close drawer and dropdown on route change
  useEffect(() => {
    setMobileOpen(false);
    setLangOpen(false);
  }, [location.pathname]);

  // Close language dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const currentLang =
    languages.find((item) => item.code === language) || languages[0];

  return (
    <>
      <header
        className={[
          'sticky top-0 z-40 w-full transition-all duration-300',
          scrolled
            ? 'bg-cream/80 backdrop-blur-md shadow-nav-glass border-b border-soil/10 py-2.5'
            : 'bg-cream/95 border-b border-transparent py-3.5',
        ].join(' ')}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          {/* Logo */}
          <BrandLogo />

          {/* Desktop Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1 bg-card/70 border border-soil/10 rounded-full px-2 py-1.5 shadow-sm"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  [
                    'relative px-3.5 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap',
                    isActive
                      ? 'text-white font-semibold'
                      : 'text-soil hover:text-deep hover:bg-fresh/10',
                  ].join(' ')
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-full bg-deep shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher (Desktop & Tablet) */}
            <div ref={langRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setLangOpen((prev) => !prev)}
                aria-expanded={langOpen}
                aria-label="Select language"
                className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-card border border-soil/15 hover:border-fresh text-soil hover:text-deep inline-flex items-center gap-2 text-sm font-medium shadow-sm transition-colors"
              >
                <Globe className="w-4 h-4 text-fresh" />
                <span>{currentLang.label}</span>
                <ChevronDown
                  className={[
                    'w-4 h-4 text-soil/60 transition-transform duration-200',
                    langOpen ? 'rotate-180' : '',
                  ].join(' ')}
                />
              </button>

              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 mt-2 w-48 bg-card rounded-2xl shadow-soft-lg border border-soil/10 p-1.5 z-50"
                  >
                    {languages.map((lang) => {
                      const active = lang.code === language;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => {
                            setLanguage(lang.code);
                            setLangOpen(false);
                          }}
                          className={[
                            'w-full min-h-[42px] px-3 py-2 rounded-xl text-left text-sm flex items-center justify-between transition-colors',
                            active
                              ? 'bg-deep-50 text-deep font-semibold'
                              : 'text-soil hover:bg-cream-warm/70',
                          ].join(' ')}
                        >
                          <span>{lang.nativeName}</span>
                          {active && <Check className="w-4 h-4 text-fresh" />}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Cart Drawer Trigger */}
            <button
              id="navbar-cart-icon"
              type="button"
              onClick={openDrawer}
              aria-label={`${t.cart} (${totalCount})`}
              className="relative min-h-[44px] min-w-[44px] px-3 rounded-2xl bg-card border border-soil/15 hover:border-fresh text-deep inline-flex items-center justify-center shadow-sm transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-5 h-5" />
              <AnimatePresence mode="popLayout">
                {totalCount > 0 && (
                  <motion.span
                    key={totalCount}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                    className="absolute -top-1.5 -right-1.5 min-w-[22px] h-[22px] px-1 rounded-full bg-harvest text-soil-dark font-heading text-xs font-bold flex items-center justify-center shadow-sm border-2 border-cream"
                  >
                    {totalCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Login or Profile Button (Desktop) */}
            {isAuthenticated ? (
              <Link to="/profile" className="hidden sm:inline-flex">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<User className="w-4 h-4 text-fresh-dark" />}
                >
                  {user?.name?.split(' ')[0] || 'Profile'}
                </Button>
              </Link>
            ) : (
              <Link to="/login" className="hidden sm:inline-flex">
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<LogIn className="w-4 h-4" />}
                >
                  {t.login}
                </Button>
              </Link>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden min-h-[44px] min-w-[44px] rounded-2xl bg-card border border-soil/15 text-deep inline-flex items-center justify-center shadow-sm hover:bg-fresh/10 transition-colors"
            >
              {mobileOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-soil-dark/45 backdrop-blur-sm"
            />

            {/* Slide-in Drawer */}
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-xs bg-cream shadow-soft-lg border-l border-soil/10 flex flex-col justify-between overflow-y-auto"
            >
              <div>
                {/* Drawer Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-soil/10 bg-cream-soft">
                  <BrandLogo onClick={() => setMobileOpen(false)} />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="min-h-[44px] min-w-[44px] rounded-2xl bg-card border border-soil/10 text-soil hover:text-deep inline-flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Drawer Links */}
                <nav
                  aria-label="Mobile navigation"
                  className="p-4 flex flex-col gap-1.5"
                >
                  {navItems.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <motion.div
                        key={item.to}
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.04 }}
                      >
                        <NavLink
                          to={item.to}
                          end={item.end}
                          className={({ isActive }) =>
                            [
                              'min-h-[50px] px-4 py-3 rounded-2xl flex items-center gap-3.5 font-heading font-medium text-base transition-colors',
                              isActive
                                ? 'bg-deep text-white shadow-soft'
                                : 'text-soil hover:bg-fresh/10 hover:text-deep',
                            ].join(' ')
                          }
                        >
                          <Icon className="w-5 h-5 shrink-0" />
                          <span>{item.label}</span>
                        </NavLink>
                      </motion.div>
                    );
                  })}
                </nav>

                {/* Language Pills inside Mobile Drawer */}
                <div className="px-4 pt-2 pb-4">
                  <p className="text-xs font-heading font-semibold uppercase tracking-wider text-soil/65 mb-2.5 px-1 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-fresh" />
                    Language / भाषा
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {languages.map((lang) => {
                      const active = lang.code === language;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => setLanguage(lang.code)}
                          className={[
                            'min-h-[44px] px-3 py-2 rounded-2xl text-sm font-medium border transition-all',
                            active
                              ? 'bg-fresh/15 border-fresh text-deep font-semibold'
                              : 'bg-card border-soil/10 text-soil hover:border-fresh/50',
                          ].join(' ')}
                        >
                          {lang.nativeName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Drawer Footer CTA */}
              <div className="p-4 border-t border-soil/10 bg-cream-soft flex flex-col gap-2.5">
                <Button
                  variant="outline"
                  fullWidth
                  leftIcon={<ShoppingCart className="w-5 h-5" />}
                  onClick={() => {
                    setMobileOpen(false);
                    openDrawer();
                  }}
                >
                  {t.cart} ({totalCount})
                </Button>
                {isAuthenticated ? (
                  <Link to="/profile" onClick={() => setMobileOpen(false)}>
                    <Button
                      variant="primary"
                      fullWidth
                      leftIcon={<User className="w-5 h-5" />}
                    >
                      {user?.name || 'Profile'}
                    </Button>
                  </Link>
                ) : (
                  <Link to="/login" onClick={() => setMobileOpen(false)}>
                    <Button
                      variant="primary"
                      fullWidth
                      leftIcon={<LogIn className="w-5 h-5" />}
                    >
                      {t.login}
                    </Button>
                  </Link>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navbar;
