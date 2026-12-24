'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import idTranslations from '@/locales/id.json';
import enTranslations from '@/locales/en.json';

type Locale = 'id' | 'en';

interface LanguageContextType {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t: (path: string, fallback?: string) => any;
}

const dictionaries = {
  id: idTranslations,
  en: enTranslations,
};

const LanguageContext = createContext<LanguageContextType>({
  locale: 'id',
  setLocale: () => {},
  t: (path: string, fallback?: string) => fallback || path,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('id');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const saved = localStorage.getItem('oishi_lang') as Locale | null;
    if (saved && (saved === 'id' || saved === 'en')) {
      setLocaleState(saved);
    }
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem('oishi_lang', newLocale);
  };

  const t = (path: string, fallback?: string) => {
    const keys = path.split('.');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let current: any = dictionaries[locale];

    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = current[key];
      } else {
        return fallback || path;
      }
    }
    return current;
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
