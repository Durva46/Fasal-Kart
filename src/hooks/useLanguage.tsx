import {
  createContext,
  useContext,
  useMemo,
  useCallback,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';

export type LanguageCode = 'EN' | 'HI' | 'MR' | 'GU';

export interface LanguageOption {
  code: LanguageCode;
  shortLabel: string;
  nativeName: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'EN', shortLabel: 'EN', nativeName: 'English' },
  { code: 'HI', shortLabel: 'HI', nativeName: 'हिंदी' },
  { code: 'MR', shortLabel: 'MR', nativeName: 'मराठी' },
  { code: 'GU', shortLabel: 'GU', nativeName: 'ગુજરાતી' },
];

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  options: LanguageOption[];
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * Provides persisted react-i18next language state across the editorial platform.
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();

  const setLanguage = useCallback(
    (code: LanguageCode) => {
      void i18n.changeLanguage(code.toLowerCase());
    },
    [i18n]
  );

  const rawLang = (i18n.language || 'en').slice(0, 2).toUpperCase();
  const language: LanguageCode = (
    ['EN', 'HI', 'MR', 'GU'].includes(rawLang) ? rawLang : 'EN'
  ) as LanguageCode;

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      options: LANGUAGE_OPTIONS,
    }),
    [language, setLanguage]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
