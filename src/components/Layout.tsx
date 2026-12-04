import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Header } from './Header';
import { Footer } from './Footer';
import { CartDrawer } from './CartDrawer';
import { FasalKartAssistant } from './assistant';
import { ScrollToTop } from './PageTransition';
import { LowDataBanners } from './LowDataBanners';
import { LowDataDevPanel } from './LowDataDevPanel';

/**
 * Shared global layout wrapper with skip-link, fixed header, cart drawer, and footer.
 */
export function Layout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col bg-ivory-50 text-ink-900 overflow-x-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[90] focus:px-5 focus:py-2.5 focus:rounded-pill focus:bg-forest-900 focus:text-ivory-50 focus:text-xs focus:font-medium"
      >
        {t('nav.skipToContent')}
      </a>

      <ScrollToTop />
      <Header />
      <LowDataBanners />
      <CartDrawer />

      <main id="main-content" tabIndex={-1} className="flex-1 w-full focus:outline-none">
        {children}
      </main>

      <Footer />
      {import.meta.env.DEV && <LowDataDevPanel />}
      <FasalKartAssistant />
    </div>
  );
}
