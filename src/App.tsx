import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useLenis } from './hooks/useLenis';
import { useLowDataMode } from './hooks/useLowDataMode';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from './lib/motion';
import { CustomCursor, Layout, BrandedLoader } from './components';

const NavigatorPage = lazy(() => import('./pages/NavigatorPage'));
const AuditTrail = lazy(() => import('./pages/AuditTrail'));
const Settings = lazy(() => import('./pages/Settings'));
const AssistantPreview = lazy(() => import('./pages/AssistantPreview'));
const NotFound = lazy(() => import('./pages/NotFound'));

const ROUTE_TITLES: Record<string, string> = {
  '/': 'FasalKart Citizen Service Navigator',
  '/audit': 'Navigator Audit Trail | FasalKart',
  '/settings': 'Settings | FasalKart',
  '/assistant-preview': 'Kisan Mitra States | FasalKart',
};

function RouteTitleManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = ROUTE_TITLES[pathname] || 'FasalKart Citizen Service Navigator';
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
    const timer = setTimeout(() => setShowSplash(false), 600);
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
            transition={{ duration: EDITORIAL_DURATION.fast, ease: EDITORIAL_EASE }}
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
              <Route path="/" element={<NavigatorPage />} />
              <Route path="/audit" element={<AuditTrail />} />
              <Route path="/settings" element={<Settings />} />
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
