import { createContext, useContext, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';

export const LANGUAGES = [
  { code: 'EN', label: 'EN', nativeName: 'English' },
  { code: 'HI', label: 'हिंदी', nativeName: 'हिंदी' },
  { code: 'MR', label: 'मराठी', nativeName: 'मराठी' },
  { code: 'GU', label: 'ગુજરાતી', nativeName: 'ગુજરાતી' },
];

const LanguageContext = createContext(null);

/**
 * Bridges react-i18next state with Navbar & UI components, saving choices to localStorage.
 */
export function LanguageProvider({ children }) {
  const { t: translate, i18n } = useTranslation();

  const changeLanguage = useCallback(
    (code) => {
      i18n.changeLanguage(code);
    },
    [i18n]
  );

  const language = i18n.language || 'EN';

  const t = useMemo(
    () => ({
      home: translate('nav.home'),
      marketplace: translate('nav.marketplace'),
      mandiRates: translate('nav.mandiRates'),
      weather: translate('nav.weather'),
      advisory: translate('nav.advisory'),
      dashboard: translate('nav.dashboard'),
      login: translate('nav.login'),
      profile: translate('nav.profile'),
      cart: translate('nav.cart'),
      tagline: translate('nav.tagline'),
      skipToContent: translate('nav.skipToContent'),
    }),
    [translate]
  );

  const value = useMemo(
    () => ({
      language,
      setLanguage: changeLanguage,
      t,
      languages: LANGUAGES,
    }),
    [language, changeLanguage, t]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
