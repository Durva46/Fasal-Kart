import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useLenis } from './hooks/useLenis';
import { useLowDataMode } from './hooks/useLowDataMode';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from './lib/motion';
import {
  CustomCursor,
  Layout,
  ProtectedRoute,
  BrandedLoader,
} from './components';

// Lazy-loaded page chunks
const Home = lazy(() => import('./pages/Home'));
const Marketplace = lazy(() => import('./pages/Marketplace'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation'));
const MarketPrices = lazy(() => import('./pages/MarketPrices'));
const Weather = lazy(() => import('./pages/Weather'));
const Advisory = lazy(() => import('./pages/Advisory'));
const CropCalendar = lazy(() => import('./pages/CropCalendar'));
const SellProduce = lazy(() => import('./pages/SellProduce'));
const About = lazy(() => import('./pages/About'));
const SignIn = lazy(() => import('./pages/SignIn'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));
const DesignSystem = lazy(() => import('./pages/DesignSystem'));
const AssistantPreview = lazy(() => import('./pages/AssistantPreview'));
const NotFound = lazy(() => import('./pages/NotFound'));

const ROUTE_TITLES: Record<string, string> = {
  '/': 'FasalKart — Grow with confidence. Sell with certainty.',
  '/marketplace': 'Marketplace | FasalKart',
  '/market-prices': 'Market Prices | FasalKart',
  '/weather': 'Weather | FasalKart',
  '/advisory': 'Crop Advisory | FasalKart',
  '/crop-calendar': 'Crop Calendar | FasalKart',
  '/sell': 'List Your Produce | FasalKart',
  '/about': 'About the Creator | FasalKart',
  '/checkout': 'Checkout | FasalKart',
  '/order-confirmation': 'Order Confirmed | FasalKart',
  '/sign-in': 'Sign In | FasalKart',
  '/dashboard': 'Farmer Dashboard | FasalKart',
  '/profile': 'Profile | FasalKart',
  '/settings': 'Settings | FasalKart',
  '/design-system': 'Design System | FasalKart',
  '/assistant-preview': 'Assistant Preview | FasalKart',
};

function RouteTitleManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname.startsWith('/product/')) {
      document.title = 'Product Detail | FasalKart';
      return;
    }
    document.title =
      ROUTE_TITLES[pathname] || '404 — Page Not Found | FasalKart';
  }, [pathname]);

  return null;
}

function App() {
  useLenis();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const { isLowData } = useLowDataMode();
  const [showSplash, setShowSplash] = useState(!shouldReduceMotion && !isLowData);

  useEffect(() => {
    if (shouldReduceMotion || isLowData) {
      setShowSplash(false);
      return;
    }
    const timer = setTimeout(() => setShowSplash(false), 900);
    return () => clearTimeout(timer);
  }, [shouldReduceMotion, isLowData]);

  return (
    <>
      <RouteTitleManager />
      <CustomCursor />

      <AnimatePresence>
        {showSplash && (
          <motion.div
            key="branded-splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: EDITORIAL_DURATION.fast,
              ease: EDITORIAL_EASE,
            }}
            className="fixed inset-0 z-[90]"
          >
            <BrandedLoader fullScreen />
          </motion.div>
        )}
      </AnimatePresence>

      <Layout>
        <Suspense fallback={<BrandedLoader fullScreen={false} />}>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Home />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order-confirmation" element={<OrderConfirmation />} />
              <Route path="/market-prices" element={<MarketPrices />} />
              <Route path="/weather" element={<Weather />} />
              <Route path="/advisory" element={<Advisory />} />
              <Route path="/crop-calendar" element={<CropCalendar />} />
              <Route path="/sell" element={<SellProduce />} />
              <Route path="/about" element={<About />} />
              <Route path="/sign-in" element={<SignIn />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                }
              />
              <Route path="/design-system" element={<DesignSystem />} />
              <Route path="/assistant-preview" element={<AssistantPreview />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </Layout>
    </>
  );
}

export default App;
