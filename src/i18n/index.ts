import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';
import hi from './locales/hi.json';
import mr from './locales/mr.json';
import gu from './locales/gu.json';

export const LANG_STORAGE_KEY = 'fasalkart_editorial_lang';

const HTML_LANG_MAP: Record<string, string> = {
  EN: 'en',
  HI: 'hi',
  MR: 'mr',
  GU: 'gu',
};

function readInitialLanguage(): string {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return saved && ['EN', 'HI', 'MR', 'GU'].includes(saved) ? saved : 'EN';
  } catch {
    return 'EN';
  }
}

const initialLng = readInitialLanguage();

i18n.use(initReactI18next).init({
  resources: {
    EN: { translation: en },
    HI: { translation: hi },
    MR: { translation: mr },
    GU: { translation: gu },
  },
  lng: initialLng,
  fallbackLng: 'EN',
  interpolation: {
    escapeValue: false,
  },
});

if (typeof document !== 'undefined') {
  document.documentElement.lang = HTML_LANG_MAP[initialLng] || 'en';
}

i18n.on('languageChanged', (lng) => {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = HTML_LANG_MAP[lng] || 'en';
  }
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lng);
  } catch {
    // Ignore storage failures
  }
});

export default i18n;
