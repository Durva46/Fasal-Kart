import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { CartDrawer } from './CartDrawer';
import { ScrollProgressBar } from './ScrollProgressBar';
import { ScrollToTop } from './PageTransition';
import { useLanguage } from '../hooks/useLanguage';

/**
 * Shared application shell with keyboard skip-link, scroll progress bar,
 * sticky navbar, cart drawer, and footer.
 */
export function Layout({ children }) {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-cream bg-grain text-soil overflow-x-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:px-4 focus:py-2.5 focus:rounded-2xl focus:bg-deep focus:text-white focus:font-heading focus:text-sm focus:font-bold focus:shadow-soft-lg"
      >
        {t.skipToContent}
      </a>
      <ScrollToTop />
      <ScrollProgressBar />
      <Navbar />
      <CartDrawer />
      <main id="main-content" tabIndex={-1} className="flex-1 w-full focus:outline-none">
        {children}
      </main>
      <Footer />
    </div>
  );
}

export default Layout;
