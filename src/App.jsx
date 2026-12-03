import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Layout } from './components';
import { GrowingPlantLoader } from './components/GrowingPlantLoader';
import { ProtectedRoute } from './components/ProtectedRoute';

// Lazy-loaded route pages for optimal bundle splitting
const Home = lazy(() => import('./pages/Home'));
const Marketplace = lazy(() => import('./pages/Marketplace'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'));
const MandiRates = lazy(() => import('./pages/MandiRates'));
const Weather = lazy(() => import('./pages/Weather'));
const Advisory = lazy(() => import('./pages/Advisory'));
const SellCrop = lazy(() => import('./pages/SellCrop'));
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Profile = lazy(() => import('./pages/Profile'));
const NotFound = lazy(() => import('./pages/NotFound'));

const ROUTE_TITLES = {
  '/': 'FasalKart | Grow Smarter. Sell Better.',
  '/marketplace': 'Marketplace | FasalKart',
  '/checkout': 'Checkout | FasalKart',
  '/cart': 'Checkout | FasalKart',
  '/order-success': 'Order Confirmed | FasalKart',
  '/mandi-rates': 'Live Mandi Rates | FasalKart',
  '/weather': 'Agri-Weather Forecast | FasalKart',
  '/advisory': 'Crop Advisory | FasalKart',
  '/sell': 'Sell Your Crop | FasalKart',
  '/login': 'Login / Sign Up | FasalKart',
  '/dashboard': 'Farmer Dashboard | FasalKart',
  '/profile': 'My Profile | FasalKart',
};

function RouteTitleManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname.startsWith('/product/')) {
      document.title = 'Product Details | FasalKart';
      return;
    }
    document.title = ROUTE_TITLES[pathname] || 'Page Not Found | FasalKart';
  }, [pathname]);

  return null;
}

function App() {
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const [showSplash, setShowSplash] = useState(!shouldReduceMotion);

  useEffect(() => {
    if (shouldReduceMotion) {
      setShowSplash(false);
      return;
    }
    const timer = setTimeout(() => setShowSplash(false), 850);
    return () => clearTimeout(timer);
  }, [shouldReduceMotion]);

  return (
    <>
      <RouteTitleManager />

      <AnimatePresence>
        {showSplash && (
          <motion.div
            key="app-splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="fixed inset-0 z-[80]"
          >
            <GrowingPlantLoader fullScreen />
          </motion.div>
        )}
      </AnimatePresence>

      <Layout>
        <Suspense fallback={<GrowingPlantLoader fullScreen={false} />}>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Home />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/cart" element={<Checkout />} />
              <Route path="/order-success" element={<OrderSuccess />} />
              <Route path="/mandi-rates" element={<MandiRates />} />
              <Route path="/weather" element={<Weather />} />
              <Route path="/advisory" element={<Advisory />} />
              <Route path="/sell" element={<SellCrop />} />
              <Route path="/login" element={<Login />} />

              {/* Protected Farmer/Buyer Dashboard & Profile Routes */}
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

              <Route path="*" element={<NotFound />} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </Layout>
    </>
  );
}

export default App;
