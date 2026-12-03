import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';
import hi from './locales/hi.json';
import mr from './locales/mr.json';
import gu from './locales/gu.json';

export const LANG_STORAGE_KEY = 'fasalkart_editorial_lang';

const SUPPORTED_LNGS = ['en', 'hi', 'mr', 'gu'] as const;

function readInitialLanguage(): string {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY)?.toLowerCase();
    return saved && (SUPPORTED_LNGS as readonly string[]).includes(saved)
      ? saved
      : 'en';
  } catch {
    return 'en';
  }
}

const initialLng = readInitialLanguage();

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
    mr: { translation: mr },
    gu: { translation: gu },
  },
  lng: initialLng,
  fallbackLng: 'en',
  supportedLngs: ['en', 'hi', 'mr', 'gu'],
  interpolation: {
    escapeValue: false,
  },
});

if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLng;
}

i18n.on('languageChanged', (lng) => {
  const normalized = lng.toLowerCase();
  if (typeof document !== 'undefined') {
    document.documentElement.lang = normalized;
  }
  try {
    localStorage.setItem(LANG_STORAGE_KEY, normalized.toUpperCase());
  } catch {
    // Ignore storage failures
  }
});

export default i18n;
