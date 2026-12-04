import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import './i18n';
import {
  LanguageProvider,
  AuthProvider,
  CartProvider,
  CropCalendarProvider,
  LowDataProvider,
} from './hooks';
import App from './App';
import './index.css';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Ignore service worker registration errors in unsupported contexts
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <LowDataProvider>
          <LanguageProvider>
            <AuthProvider>
              <CartProvider>
                <CropCalendarProvider>
                  <App />
                </CropCalendarProvider>
              </CartProvider>
            </AuthProvider>
          </LanguageProvider>
        </LowDataProvider>
      </BrowserRouter>
    </MotionConfig>
  </StrictMode>
);
