import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, Globe } from 'lucide-react';
import { useLanguage, useScrollProgress, useLowDataMode } from '../hooks';
import { EDITORIAL_EASE } from '../lib/motion';
import { cn } from '../lib/cn';
import { MobileMenu } from './MobileMenu';

export const NAV_LINKS = [
  { to: '/', key: 'nav.serviceNavigator', label: 'Service Navigator' },
  { to: '/audit', key: 'nav.auditTrail', label: 'Audit Trail' },
  { to: '/settings', key: 'dashboard.settings', label: 'Settings' },
];

export const MOBILE_NAV_LINKS = NAV_LINKS;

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
      end={to === '/'}
      className={({ isActive }) =>
        cn(
          'group relative py-2 px-1 font-sans text-sm tracking-tight whitespace-nowrap transition-colors duration-300',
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
 * Focused Techathon Navigator header with Navigator, Audit Trail, Settings,
 * EN/HI/MR/GU selector, and Low Data Mode toggle.
 */
export function Header() {
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const langRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const { language, setLanguage, options } = useLanguage();
  const { isLowData, toggleLowData } = useLowDataMode();
  const scrollProgress = useScrollProgress();

  const isHome = location.pathname === '/';
  const isLightOnHero = isHome && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    window.addEventListener('mousedown', onClickOutside);
    return () => window.removeEventListener('mousedown', onClickOutside);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setLangOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header
        className={cn(
          'fixed top-0 inset-x-0 z-40 transition-all duration-500 ease-editorial',
          scrolled || !isHome
            ? 'bg-ivory-50/95 backdrop-blur-md border-b border-ink-900/12 text-ink-900'
            : 'bg-transparent text-ivory-50'
        )}
      >
        <div className="editorial-container flex items-center justify-between h-[72px] gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 group focus:outline-none shrink-0"
          >
            <span
              className={cn(
                'font-display text-2xl tracking-tight transition-colors duration-300',
                isLightOnHero ? 'text-ivory-50' : 'text-forest-900'
              )}
            >
              FasalKart
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7"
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

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Language Switcher */}
            <div ref={langRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setLangOpen((prev) => !prev)}
                aria-expanded={langOpen}
                aria-label="Select language"
                className={cn(
                  'min-h-[44px] px-3.5 rounded-pill border text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-300 cursor-pointer',
                  isLightOnHero
                    ? 'border-ivory-50/35 hover:border-ivory-50 text-ivory-50'
                    : 'border-ink-900/15 hover:border-forest-900 text-ink-900'
                )}
              >
                <Globe className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{language}</span>
                <ChevronDown
                  strokeWidth={1.5}
                  className={cn('w-3.5 h-3.5 transition-transform', langOpen && 'rotate-180')}
                />
              </button>

              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                    className="absolute right-0 mt-2 w-40 rounded-card bg-ivory-50 border border-ink-900/15 py-1.5 z-50 text-ink-900 shadow-lg"
                  >
                    {options.map((opt) => (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => {
                          setLanguage(opt.code);
                          setLangOpen(false);
                        }}
                        className={cn(
                          'w-full min-h-[40px] px-4 py-2 text-left text-xs flex items-center justify-between transition-colors cursor-pointer',
                          opt.code === language
                            ? 'text-forest-900 font-semibold bg-sage-300/25'
                            : 'text-ink-900/80 hover:bg-ink-900/[0.04]'
                        )}
                      >
                        <span>{opt.nativeName}</span>
                        <span className="text-[11px] text-stone-500">{opt.shortLabel}</span>
                      </button>
                    ))}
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
                'hidden md:inline-flex min-h-[44px] px-3.5 rounded-pill border items-center gap-2 text-xs font-medium transition-colors duration-300 cursor-pointer',
                isLowData
                  ? isLightOnHero
                    ? 'border-ochre-400 bg-ochre-500/20 text-ivory-50'
                    : 'border-forest-900 bg-forest-900 text-ivory-50'
                  : isLightOnHero
                  ? 'border-ivory-50/35 hover:border-ivory-50 text-ivory-50'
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

            {/* Mobile Menu Trigger (>=44px) */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className={cn(
                'lg:hidden min-h-[44px] min-w-[44px] rounded-pill border inline-flex items-center justify-center transition-colors cursor-pointer',
                isLightOnHero
                  ? 'border-ivory-50/35 text-ivory-50'
                  : 'border-ink-900/15 text-ink-900'
              )}
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-transparent overflow-hidden"
        >
          <div
            className={cn(
              'h-full origin-left transition-transform duration-150',
              isLightOnHero ? 'bg-ochre-400' : 'bg-forest-900'
            )}
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      </header>

      <MobileMenu isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}
